package com.backand.tambayanguild.service;

import java.util.List;
import java.util.NoSuchElementException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.backand.tambayanguild.entity.GroupQuizEntity;
import com.backand.tambayanguild.repository.GroupQuizRepository;

@Service
public class GroupQuizService {
    @Autowired
    GroupQuizRepository gqrepo;
    @Autowired com.backand.tambayanguild.service.ProgressService progress;
    @Autowired com.backand.tambayanguild.repository.UserRepository users;
    @Autowired com.backand.tambayanguild.repository.GuildMembersRepository memberships;
    @Autowired com.backand.tambayanguild.repository.FlashcardRepository flashcards;
    @Autowired com.backand.tambayanguild.repository.GuildRepository guilds;
    @Autowired com.backand.tambayanguild.repository.DeckRepository decks;
    @Autowired com.backand.tambayanguild.repository.QuizResultRepository results;
    @Autowired com.backand.tambayanguild.service.CurrentUserService current;
    private final tools.jackson.databind.ObjectMapper objectMapper = new tools.jackson.databind.ObjectMapper();

    public GroupQuizService() {
    }

    // Create
    public GroupQuizEntity postGroupQuiz(GroupQuizEntity quiz) {
        quiz.setId(null);
        if (quiz.getGuild() == null || quiz.getCreatedBy() == null) {
            throw new RuntimeException("Guild and creator are required!");
        }
        if (quiz.getStatus() == null) {
            quiz.setStatus("WAITING");
        }
        if(!"WAITING".equals(quiz.getStatus()))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"New quizzes must start in WAITING status");
        if(quiz.getTimeLimitSeconds()==null||quiz.getTimeLimitSeconds()<10||quiz.getTimeLimitSeconds()>3600)throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"Time limit must be between 10 and 3600 seconds");
        if (quiz.getScheduledAt() != null && !quiz.getScheduledAt().isAfter(utcNow())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    "Choose a future date and time for the quiz.");
        }
        if ((quiz.getScheduledAt() == null) != (quiz.getScheduledEndsAt() == null)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    "A scheduled quiz needs both a start and end date and time.");
        }
        if (quiz.getScheduledAt() != null
                && !quiz.getScheduledEndsAt().isAfter(quiz.getScheduledAt())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    "The quiz end date and time must be after the start.");
        }
        var guild = guilds.findById(quiz.getGuild().getId()).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"Guild not found"));
        var creator = users.findById(quiz.getCreatedBy().getId()).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"User not found"));
        progress.requireMember(guild.getId(),creator.getId());
        quiz.setGuild(guild); quiz.setCreatedBy(creator);
        if(quiz.getDeck()==null)throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"A flashcard deck is required for a quiz");
        var deck=decks.findById(quiz.getDeck().getId()).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"Deck not found"));if(!deck.getGuild().getId().equals(guild.getId()))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"Quiz deck must belong to its guild");if(flashcards.findByDeck_Id(deck.getId()).isEmpty())throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"Quiz deck needs flashcards");quiz.setDeck(deck);
        return gqrepo.save(quiz);
    }

    // Read
    @org.springframework.transaction.annotation.Transactional
    public List<GroupQuizEntity> getAllGroupQuizzes() {
        var quizzes = gqrepo.findAll();
        quizzes.forEach(this::refreshScheduledStatus);
        return quizzes;
    }

    @org.springframework.transaction.annotation.Transactional
    public List<GroupQuizEntity> getGroupQuizzesByGuild(Long guildId) {
        var quizzes = gqrepo.findByGuild_Id(guildId);
        quizzes.forEach(this::refreshScheduledStatus);
        return quizzes;
    }

    @org.springframework.scheduling.annotation.Scheduled(fixedDelay = 15000)
    @org.springframework.transaction.annotation.Transactional
    public void startScheduledQuizzes() {
        gqrepo.findByStatusIn(java.util.List.of("WAITING", "ACTIVE"))
                .forEach(this::refreshScheduledStatus);
    }

    // Update (title, status, time limit)
    public GroupQuizEntity putGroupQuizDetails(Long id, GroupQuizEntity newQuizDetails) {
        try {
            Long actorId=current.requireUserId();
            GroupQuizEntity quiz = gqrepo.findById(id).get();
            if(!quiz.getCreatedBy().getId().equals(actorId))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,"Only quiz host can edit it");
            if(!"WAITING".equals(quiz.getStatus()))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT,"Only waiting quizzes can be edited");
            quiz.setTitle(newQuizDetails.getTitle());
            if (newQuizDetails.getScheduledAt() != null
                    || newQuizDetails.getScheduledEndsAt() != null) {
                if (newQuizDetails.getScheduledAt() == null
                        || !newQuizDetails.getScheduledAt().isAfter(utcNow())) {
                    throw new org.springframework.web.server.ResponseStatusException(
                            org.springframework.http.HttpStatus.BAD_REQUEST,
                            "Choose a future date and time for the quiz.");
                }
                if (newQuizDetails.getScheduledEndsAt() == null
                        || !newQuizDetails.getScheduledEndsAt().isAfter(newQuizDetails.getScheduledAt())) {
                    throw new org.springframework.web.server.ResponseStatusException(
                            org.springframework.http.HttpStatus.BAD_REQUEST,
                            "Choose an end date and time after the quiz start.");
                }
                quiz.setScheduledAt(newQuizDetails.getScheduledAt());
                quiz.setScheduledEndsAt(newQuizDetails.getScheduledEndsAt());
            }
            if(newQuizDetails.getTimeLimitSeconds()==null||newQuizDetails.getTimeLimitSeconds()<10||newQuizDetails.getTimeLimitSeconds()>3600)throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"Time limit must be between 10 and 3600 seconds");
            quiz.setTimeLimitSeconds(newQuizDetails.getTimeLimitSeconds());
            return gqrepo.save(quiz);
        } catch (NoSuchElementException ex) {
            throw new RuntimeException("Group quiz " + id + " does not exist!");
        }
    }

    // Delete
    public String deleteGroupQuiz(Long id) {
        String msg = "";
        if (gqrepo.findById(id).isPresent()) {
            Long actorId=current.requireUserId();if(!gqrepo.findById(id).orElseThrow().getCreatedBy().getId().equals(actorId))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,"Only quiz host can delete it");
            results.deleteAll(results.findByGroupQuiz_IdOrderByScoreDesc(id));
            gqrepo.deleteById(id);
            msg = "Group quiz " + id + " is successfully deleted!";
        } else {
            msg = id + " does not exist!";
        }
        return msg;
    }

    @org.springframework.transaction.annotation.Transactional
    public java.util.Map<String,Object> start(Long quizId,Long userId){
        GroupQuizEntity quiz=gqrepo.findById(quizId).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"Quiz not found"));
        progress.requireMember(quiz.getGuild().getId(),userId);
        if(!quiz.getCreatedBy().getId().equals(userId))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,"Only the host can start this quiz");
        if (quiz.getScheduledAt() != null && quiz.getScheduledAt().isAfter(utcNow())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.CONFLICT,
                    "This quiz is scheduled for a later date and time.");
        }
        if(!"WAITING".equals(quiz.getStatus()))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT,"Quiz is not waiting");
        if(quiz.getTimeLimitSeconds()==null||quiz.getTimeLimitSeconds()<10||quiz.getTimeLimitSeconds()>3600)throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"Time limit must be between 10 and 3600 seconds");
        quiz.setStatus("ACTIVE");
        quiz.setStartedAt(utcNow());
        quiz.setQuestionStartedAt(quiz.getStartedAt());
        quiz.setCurrentQuestionIndex(0);
        quiz.setEndsAt(quiz.getStartedAt().plusSeconds(getQuizDurationSeconds(quiz)));
        gqrepo.save(quiz);
        return quizView(quiz,false);
    }

    @org.springframework.transaction.annotation.Transactional
    public java.util.Map<String,Object> answerQuestion(Long quizId,Long userId,Long questionId,String answer){
        GroupQuizEntity quiz=gqrepo.findById(quizId).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"Quiz not found"));
        progress.requireMember(quiz.getGuild().getId(),userId);
        refreshScheduledStatus(quiz);
        if(!"ACTIVE".equals(quiz.getStatus()))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT,"Quiz is not active");
        var cards=getShuffledCards(quiz);
        int questionIndex=quiz.getCurrentQuestionIndex();
        if(questionIndex>=cards.size()||!cards.get(questionIndex).getId().equals(questionId))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT,"The group has moved to another question");
        var result=results.findByGroupQuiz_IdAndUser_Id(quizId,userId).orElseGet(()->results.save(new com.backand.tambayanguild.entity.QuizResultEntity(quiz,progress.user(userId),cards.size())));
        var answers=readAnswers(result);
        if(answers.containsKey(questionId))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT,"You already answered this question");
        answers.put(questionId,answer==null?"":answer.trim());
        result.setAnswersJson(writeAnswers(answers));
        results.save(result);
        advanceQuestionIfReady(quiz);
        return session(quizId,userId);
    }

    @org.springframework.transaction.annotation.Transactional
    public java.util.Map<String,Object> session(Long quizId,Long userId){GroupQuizEntity quiz=gqrepo.findById(quizId).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"Quiz not found"));progress.requireMember(quiz.getGuild().getId(),userId);refreshScheduledStatus(quiz);if("ACTIVE".equals(quiz.getStatus()))registerParticipant(quiz,userId);var view=quizView(quiz,"FINISHED".equals(quiz.getStatus()));var result=results.findByGroupQuiz_IdAndUser_Id(quizId,userId).orElse(null);var answers=result==null?new java.util.LinkedHashMap<Long,String>():readAnswers(result);view.put("answeredQuestionIds",new java.util.ArrayList<>(answers.keySet()));view.put("submittedAnswers",answers);view.put("resultComplete",result!=null&&result.getCompletedAt()!=null);return view;}
    public java.util.Map<String,Object> results(Long quizId,Long userId){GroupQuizEntity quiz=gqrepo.findById(quizId).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"Quiz not found"));progress.requireMember(quiz.getGuild().getId(),userId);java.util.Map<String,Object> out=new java.util.LinkedHashMap<>();out.put("quiz",quizView(quiz,false));out.put("results",results.findByGroupQuiz_IdOrderByScoreDesc(quizId).stream().filter(r->r.getCompletedAt()!=null).map(r->{java.util.Map<String,Object> row=new java.util.LinkedHashMap<>();row.put("userId",r.getUser().getId());row.put("username",r.getUser().getUsername());row.put("score",r.getScore());row.put("totalQuestions",r.getTotalQuestions());row.put("completedAt",r.getCompletedAt());return row;}).toList());return out;}

    public java.util.Map<String,Object> quizView(GroupQuizEntity quiz,boolean includeAnswers){
        var view=new java.util.LinkedHashMap<String,Object>();
        view.put("id",quiz.getId());
        view.put("guildId",quiz.getGuild().getId());
        view.put("title",quiz.getTitle());
        view.put("status",quiz.getStatus());
        view.put("timeLimitSeconds",quiz.getTimeLimitSeconds());
        view.put("questionCount",getQuestionCount(quiz));
        view.put("durationSeconds",getQuizDurationSeconds(quiz));
        view.put("scheduledAt",quiz.getScheduledAt());
        view.put("scheduledEndsAt",quiz.getScheduledEndsAt());
        view.put("currentQuestionIndex",quiz.getCurrentQuestionIndex());
        if(quiz.getQuestionStartedAt()!=null){var questionEndsAt=quiz.getQuestionStartedAt().plusSeconds(quiz.getTimeLimitSeconds()==null?60:quiz.getTimeLimitSeconds());view.put("questionEndsAtEpochMillis",questionEndsAt.toInstant(java.time.ZoneOffset.UTC).toEpochMilli());}
        view.put("startedAt",quiz.getStartedAt());
        view.put("endsAt",quiz.getEndsAt());
        if(quiz.getEndsAt()!=null)view.put("endsAtEpochMillis",quiz.getEndsAt().toInstant(java.time.ZoneOffset.UTC).toEpochMilli());
        view.put("hostId",quiz.getCreatedBy().getId());
        if(quiz.getDeck()!=null){
            view.put("deckId",quiz.getDeck().getId());
            view.put("questions",getShuffledCards(quiz).stream().map(card->{
                var question=new java.util.LinkedHashMap<String,Object>();
                question.put("id",card.getId());
                question.put("question",card.getQuestion());
                if(includeAnswers)question.put("answer",card.getAnswer());
                return question;
            }).toList());
        }
        return view;
    }

    private java.time.LocalDateTime utcNow() {
        return java.time.LocalDateTime.now(java.time.ZoneOffset.UTC);
    }

    private int getQuestionCount(GroupQuizEntity quiz) {
        if (quiz.getDeck() == null) return 1;
        return Math.max(1, flashcards.findByDeck_Id(quiz.getDeck().getId()).size());
    }

    private List<com.backand.tambayanguild.entity.FlashcardEntity> getShuffledCards(GroupQuizEntity quiz) {
        var cards = new java.util.ArrayList<>(flashcards.findByDeck_Id(quiz.getDeck().getId()));
        // Use the quiz ID as the seed so every participant sees the same shuffled order.
        java.util.Collections.shuffle(cards, new java.util.Random(quiz.getId()));
        return cards;
    }

    private void registerParticipant(GroupQuizEntity quiz,Long userId){
        if(results.findByGroupQuiz_IdAndUser_Id(quiz.getId(),userId).isEmpty()){
            results.save(new com.backand.tambayanguild.entity.QuizResultEntity(
                    quiz,progress.user(userId),getQuestionCount(quiz)));
        }
    }

    private java.util.Map<Long,String> readAnswers(com.backand.tambayanguild.entity.QuizResultEntity result){
        try{return objectMapper.readValue(result.getAnswersJson(),new tools.jackson.core.type.TypeReference<java.util.LinkedHashMap<Long,String>>(){});}
        catch(tools.jackson.core.JacksonException ex){throw new IllegalStateException("Could not read quiz answers",ex);}
    }

    private String writeAnswers(java.util.Map<Long,String> answers){
        try{return objectMapper.writeValueAsString(answers);}
        catch(tools.jackson.core.JacksonException ex){throw new IllegalStateException("Could not save quiz answers",ex);}
    }

    private void advanceQuestionIfReady(GroupQuizEntity quiz){
        if(!"ACTIVE".equals(quiz.getStatus()))return;
        var participantRows=results.findByGroupQuiz_IdOrderByScoreDesc(quiz.getId());
        var cards=getShuffledCards(quiz);
        if(quiz.getCurrentQuestionIndex()>=cards.size()){finishQuiz(quiz);return;}
        Long currentQuestionId=cards.get(quiz.getCurrentQuestionIndex()).getId();
        var activeParticipants=participantRows.stream().filter(row->row.getCompletedAt()==null).toList();
        boolean everyoneAnswered=!activeParticipants.isEmpty()&&activeParticipants.stream().allMatch(row->readAnswers(row).containsKey(currentQuestionId));
        long seconds=quiz.getTimeLimitSeconds()==null?60:quiz.getTimeLimitSeconds();
        long elapsed=quiz.getQuestionStartedAt()==null?0:java.time.Duration.between(quiz.getQuestionStartedAt(),utcNow()).getSeconds();
        int questionsToAdvance=everyoneAnswered?1:(int)(elapsed/seconds);
        if(questionsToAdvance<1)return;
        quiz.setCurrentQuestionIndex(quiz.getCurrentQuestionIndex()+questionsToAdvance);
        quiz.setQuestionStartedAt(everyoneAnswered?utcNow():quiz.getQuestionStartedAt().plusSeconds(questionsToAdvance*seconds));
        if(quiz.getCurrentQuestionIndex()>=getQuestionCount(quiz))finishQuiz(quiz);
        else gqrepo.save(quiz);
    }

    private void finishQuiz(GroupQuizEntity quiz){
        if("FINISHED".equals(quiz.getStatus()))return;
        quiz.setStatus("FINISHED");
        gqrepo.save(quiz);
        var cards=flashcards.findByDeck_Id(quiz.getDeck().getId());
        for(var result:results.findByGroupQuiz_IdOrderByScoreDesc(quiz.getId())){
            if(result.getCompletedAt()!=null)continue;
            var answers=readAnswers(result);
            int score=(int)cards.stream().filter(card->card.getAnswer().trim().equalsIgnoreCase(answers.getOrDefault(card.getId(),"").trim())).count();
            result.complete(score,cards.size());
            results.save(result);
            int xp=10+(int)Math.round(40.0*score/Math.max(1,cards.size()));
            progress.recordStudyActivity(result.getUser().getId(),xp,Math.max(1,score*2),"QUIZ");
        }
    }

    private long getQuizDurationSeconds(GroupQuizEntity quiz) {
        if (quiz.getScheduledAt() != null && quiz.getScheduledEndsAt() != null) {
            return java.time.Duration.between(
                    quiz.getScheduledAt(), quiz.getScheduledEndsAt()).getSeconds();
        }
        int secondsPerQuestion = quiz.getTimeLimitSeconds() == null
                ? 60
                : quiz.getTimeLimitSeconds();
        return secondsPerQuestion * getQuestionCount(quiz);
    }

    private void refreshScheduledStatus(GroupQuizEntity quiz) {
        var now = utcNow();
        if ("WAITING".equals(quiz.getStatus()) && quiz.getScheduledAt() != null
                && !quiz.getScheduledAt().isAfter(now)) {
            quiz.setStatus("ACTIVE");
            quiz.setStartedAt(quiz.getScheduledAt());
            quiz.setCurrentQuestionIndex(0);
            quiz.setQuestionStartedAt(quiz.getScheduledAt());
            quiz.setEndsAt(quiz.getScheduledEndsAt() != null
                    ? quiz.getScheduledEndsAt()
                    : quiz.getStartedAt().plusSeconds(getQuizDurationSeconds(quiz)));
            gqrepo.save(quiz);
        }
        if ("ACTIVE".equals(quiz.getStatus())) {
            if(quiz.getQuestionStartedAt()==null){
                quiz.setQuestionStartedAt(quiz.getStartedAt()==null?now:quiz.getStartedAt());
                quiz.setCurrentQuestionIndex(0);
                gqrepo.save(quiz);
            }
            if (quiz.getEndsAt() != null && !quiz.getEndsAt().isAfter(now)) {
                finishQuiz(quiz);
                return;
            }
            advanceQuestionIfReady(quiz);
        }
    }
}
