package com.backand.tambayanguild.service;

import com.backand.tambayanguild.entity.GuildEntity;
import com.backand.tambayanguild.repository.GuildRepository;
import org.springframework.stereotype.Service;
import java.util.List;

//Implements CRUD operations for GuildEntity entity
@Service
public class GuildService {

    private final GuildRepository guilds;
    private final com.backand.tambayanguild.repository.GuildMembersRepository memberships;
    private final com.backand.tambayanguild.repository.UserRepository users;
    private final com.backand.tambayanguild.repository.GuildApplicationRepository applications;
    private final com.backand.tambayanguild.repository.ChatMessageRepository chatMessages;
    private final com.backand.tambayanguild.repository.GroupQuizRepository quizzes;
    private final com.backand.tambayanguild.repository.QuizResultRepository quizResults;
    private final com.backand.tambayanguild.repository.DeckRepository decks;
    private final com.backand.tambayanguild.repository.FlashcardRepository flashcards;

    public GuildService(GuildRepository guilds, com.backand.tambayanguild.repository.GuildMembersRepository memberships,
                        com.backand.tambayanguild.repository.UserRepository users,
                        com.backand.tambayanguild.repository.GuildApplicationRepository applications,
                        com.backand.tambayanguild.repository.ChatMessageRepository chatMessages,
                        com.backand.tambayanguild.repository.GroupQuizRepository quizzes,
                        com.backand.tambayanguild.repository.QuizResultRepository quizResults,
                        com.backand.tambayanguild.repository.DeckRepository decks,
                        com.backand.tambayanguild.repository.FlashcardRepository flashcards) {
        this.guilds = guilds;
        this.memberships = memberships;
        this.users = users;
        this.applications = applications;
        this.chatMessages = chatMessages;
        this.quizzes = quizzes;
        this.quizResults = quizResults;
        this.decks = decks;
        this.flashcards = flashcards;
    }

    public List<GuildEntity> findAll() { 
        return guilds.findAll(); 
    }

    public GuildEntity findById(Long id) { 
        return guilds.findById(id).orElseThrow(() -> new IllegalArgumentException("GuildEntity not found: " + id)); 
    }

    public void requireLeader(Long guildId,Long userId){var member=memberships.findByGuild_IdAndUser_Id(guildId,userId).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,"Guild leader required"));if(!"LEADER".equalsIgnoreCase(member.getRole()))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,"Guild leader required");}
    public boolean isMember(Long guildId,Long userId){return memberships.existsByGuild_IdAndUser_Id(guildId,userId);}
    public void requireMembership(Long guildId,Long userId){if(!isMember(guildId,userId))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,"You must be a guild member");}

    public List<java.util.Map<String,Object>> discoverGuilds(Long userId) {
        return guilds.findAll().stream().filter(GuildEntity::getIsPublic).map(guild -> {
            boolean member = isMember(guild.getId(), userId);
            var application = applications.findByGuild_IdAndUser_Id(guild.getId(), userId).orElse(null);
            java.util.Map<String,Object> view = new java.util.LinkedHashMap<>();
            view.put("id", guild.getId());
            view.put("name", guild.getName());
            view.put("description", guild.getDescription());
            view.put("guildImageUrl", guild.getGuildImageUrl());
            view.put("memberCount", memberships.countByGuild_Id(guild.getId()));
            view.put("applicationStatus", member ? "MEMBER" : application == null ? "NONE" : application.getStatus());
            return view;
        }).toList();
    }

    @org.springframework.transaction.annotation.Transactional
    public java.util.Map<String,Object> applyToGuild(Long guildId, Long userId) {
        var guild = guilds.findById(guildId).orElseThrow(() ->
            new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Guild not found"));
        if (!guild.getIsPublic()) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Guild not found");
        }
        return submitApplication(guild, userId);
    }

    private java.util.Map<String,Object> submitApplication(GuildEntity guild, Long userId) {
        Long guildId = guild.getId();
        var user = users.findById(userId).orElseThrow(() ->
            new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "User not found"));
        if (isMember(guildId, userId)) throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT, "You are already a member of this guild");
        var application = applications.findByGuild_IdAndUser_Id(guildId, userId).orElse(null);
        if (application != null && "PENDING".equals(application.getStatus())) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT, "Your application is already waiting for approval");
        }
        if (application == null) {
            application = new com.backand.tambayanguild.entity.GuildApplicationEntity(guild, user);
        } else {
            application.setStatus("PENDING");
            application.setRequestedAt(java.time.LocalDateTime.now());
            application.setReviewedAt(null);
        }
        applications.save(application);
        return java.util.Map.of("guildId", guildId, "status", "PENDING");
    }

    public java.util.Map<String,Object> applyByInviteCode(String inviteCode, Long userId) {
        return submitApplication(findByInviteCode(inviteCode), userId);
    }

    public List<java.util.Map<String,Object>> pendingApplications(Long guildId, Long leaderId) {
        requireLeader(guildId, leaderId);
        return applications.findByGuild_IdAndStatusOrderByRequestedAtAsc(guildId, "PENDING").stream().map(application -> {
            var applicant = application.getUser();
            java.util.Map<String,Object> view = new java.util.LinkedHashMap<>();
            view.put("id", application.getId());
            view.put("userId", applicant.getId());
            view.put("username", applicant.getUsername());
            view.put("avatarUrl", applicant.getAvatarUrl());
            view.put("requestedAt", application.getRequestedAt());
            return view;
        }).toList();
    }

    @org.springframework.transaction.annotation.Transactional
    public java.util.Map<String,Object> reviewApplication(Long guildId, Long applicationId, Long leaderId, String decision) {
        requireLeader(guildId, leaderId);
        if (!"APPROVE".equalsIgnoreCase(decision) && !"REJECT".equalsIgnoreCase(decision)) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, "Choose approve or reject");
        }
        var application = applications.findByIdAndGuild_Id(applicationId, guildId).orElseThrow(() ->
            new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Application not found"));
        if (!"PENDING".equals(application.getStatus())) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT, "This application has already been reviewed");
        }
        boolean approved = "APPROVE".equalsIgnoreCase(decision);
        if (approved && !isMember(guildId, application.getUser().getId())) {
            memberships.save(new com.backand.tambayanguild.entity.GuildMembersEntity(
                application.getGuild(), application.getUser(), "OFFICER"));
        }
        application.setStatus(approved ? "APPROVED" : "REJECTED");
        application.setReviewedAt(java.time.LocalDateTime.now());
        applications.save(application);
        return java.util.Map.of("applicationId", applicationId, "status", application.getStatus());
    }

    @org.springframework.transaction.annotation.Transactional
    public GuildEntity create(GuildEntity GuildEntity) { 
        GuildEntity.setId(null); 
        if (guilds.existsByName(GuildEntity.getName())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.CONFLICT, "Guild name is already taken");
        }
        GuildEntity saved = guilds.save(GuildEntity);
        var owner=users.findById(saved.getOwner().getId()).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"Owner not found"));
        saved.setOwner(owner);
        memberships.save(new com.backand.tambayanguild.entity.GuildMembersEntity(saved, owner, "LEADER"));
        return saved;
    }

    public com.backand.tambayanguild.entity.GuildMembersEntity joinByInviteCode(String inviteCode, Long userId) {
        var guild = guilds.findByInviteCodeIgnoreCase(inviteCode.trim()).orElseThrow(() ->
                new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Invalid invite code"));
        var user = users.findById(userId).orElseThrow(() ->
                new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "User not found"));
        if (memberships.existsByGuild_IdAndUser_Id(guild.getId(), userId)) throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT, "Already a guild member");
        return memberships.save(new com.backand.tambayanguild.entity.GuildMembersEntity(guild, user, "OFFICER"));
    }

    public GuildEntity findByInviteCode(String inviteCode){return guilds.findByInviteCodeIgnoreCase(inviteCode.trim()).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,"Invalid invite code"));}
    public java.util.Map<String,Object> guildView(GuildEntity guild){var view=new java.util.LinkedHashMap<String,Object>();view.put("id",guild.getId());view.put("name",guild.getName());view.put("description",guild.getDescription());view.put("guildImageUrl",guild.getGuildImageUrl());view.put("inviteCode",guild.getInviteCode());view.put("ownerId",guild.getOwner().getId());view.put("createdAt",guild.getCreatedAt());view.put("currentStreak",guild.getCurrentStreak());view.put("bestStreak",guild.getBestStreak());view.put("isPublic",guild.getIsPublic());return view;}

    @org.springframework.transaction.annotation.Transactional
    public GuildEntity updateVisibility(Long id, Boolean isPublic, Long userId) {
        requireLeader(id, userId);
        if (isPublic == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST, "Choose public or private visibility");
        }
        GuildEntity guild = findById(id);
        guild.setIsPublic(isPublic);
        return guilds.save(guild);
    }

    public GuildEntity update(Long id, GuildEntity input) {
        GuildEntity GuildEntity = findById(id);
        if(input.getName()==null||input.getName().isBlank())throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"Guild name is required");
        if (guilds.existsByNameAndIdNot(input.getName(), id)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.CONFLICT, "Guild name is already taken");
        }
        GuildEntity.setName(input.getName()); GuildEntity.setDescription(input.getDescription());
        if (input.getGuildImageUrl() != null) {
            if (input.getGuildImageUrl().length() > 100_000
                    || !input.getGuildImageUrl().startsWith("data:image/jpeg;base64,")) {
                throw new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.BAD_REQUEST,
                        "Guild photo must be a resized JPEG image.");
            }
            GuildEntity.setGuildImageUrl(input.getGuildImageUrl());
        }
        return guilds.save(GuildEntity);
    }
    
    @org.springframework.transaction.annotation.Transactional
    public void delete(Long id) { 
        chatMessages.deleteAll(chatMessages.findByGuild_Id(id));
        for (var quiz : quizzes.findByGuild_Id(id)) {
            quizResults.deleteByGroupQuiz_Id(quiz.getId());
            quizzes.delete(quiz);
        }
        for (var deck : decks.findByGuild_Id(id)) {
            flashcards.deleteAll(flashcards.findByDeck_Id(deck.getId()));
            decks.delete(deck);
        }
        applications.deleteByGuild_Id(id);
        memberships.deleteAll(memberships.findByGuild_Id(id));
        guilds.delete(findById(id)); 
    }
}
