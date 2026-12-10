package com.backand.tambayanguild.service;

import com.backand.tambayanguild.entity.*;
import com.backand.tambayanguild.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.*;

@Service
public class ProgressService {
 private final UserRepository users; private final GuildMembersRepository memberships; private final QuestRepository quests;
 private final UserQuestRepository userQuests; private final BadgeRepository badges;
 private final XpActivityRepository xpActivities; private final UserRewardRepository userRewards;
 public ProgressService(UserRepository users,GuildMembersRepository memberships,QuestRepository quests,UserQuestRepository userQuests,BadgeRepository badges,XpActivityRepository xpActivities,UserRewardRepository userRewards){this.users=users;this.memberships=memberships;this.quests=quests;this.userQuests=userQuests;this.badges=badges;this.xpActivities=xpActivities;this.userRewards=userRewards;}
 public UserEntity user(Long id){return users.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"User not found"));}
 public GuildMembersEntity requireMember(Long guildId,Long userId){return memberships.findByGuild_IdAndUser_Id(guildId,userId).orElseThrow(()->new ResponseStatusException(HttpStatus.FORBIDDEN,"You must be a guild member"));}
 public void requireSelf(Long actor,Long target){if(!Objects.equals(actor,target))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"You may only act on your own account");}
 @Transactional public void recordStudyActivity(Long userId,int xp,int coins,String activityCode){UserEntity user=user(userId);long xpBefore=user.getXp();user.setXp(user.getXp()+multiplyXp(userId,xp));user.setCoins(user.getCoins()+multiplyCoins(userId,coins));updateStreaks(userId);updateQuests(user,activityCode,1);recordEarnedXp(user,xpBefore);}
 @Transactional public void recordStudyMinutes(Long userId,int minutes,String syncId){if(minutes<1||minutes>60)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Study time must be between 1 and 60 minutes");if(syncId==null||syncId.isBlank()||syncId.length()>100)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"A valid study sync ID is required");String sourceKey="OFFLINE_STUDY:"+syncId;if(xpActivities.existsBySourceKey(sourceKey))return;UserEntity user=user(userId);long xpBefore=user.getXp();updateStreaks(userId);updateQuests(user,"STUDY",minutes);recordEarnedXp(user,xpBefore);xpActivities.save(new XpActivityEntity(user,0,sourceKey));}
 @Transactional public void recordStudyMinutes(Long userId,int minutes){recordStudyMinutes(userId,minutes,java.util.UUID.randomUUID().toString());}
 private void updateStreaks(Long userId){LocalDate today=LocalDate.now();for(var member:memberships.findByUser_Id(userId)){LocalDate last=member.getLastActiveDate();if(!today.equals(last)){member.setCurrentStreak(last!=null&&last.equals(today.minusDays(1))?member.getCurrentStreak()+1:1);member.setBestStreak(Math.max(member.getBestStreak(),member.getCurrentStreak()));member.setLastActiveDate(today);}var guild=member.getGuild();if(!today.equals(guild.getLastStudyDate())){guild.setCurrentStreak(guild.getLastStudyDate()!=null&&guild.getLastStudyDate().equals(today.minusDays(1))?guild.getCurrentStreak()+1:1);guild.setBestStreak(Math.max(guild.getBestStreak(),guild.getCurrentStreak()));guild.setLastStudyDate(today);}}}
 private void recordEarnedXp(UserEntity user,long xpBefore){long earned=user.getXp()-xpBefore;if(earned>0)xpActivities.save(new XpActivityEntity(user,earned));awardMilestoneBadges(user);}
 public void recordStudyActivity(Long userId,int xp,int coins){recordStudyActivity(userId,xp,coins,"STUDY");}
 public void updateQuests(UserEntity user,String code,int count){LocalDate today=LocalDate.now();for(QuestEntity quest:quests.findByQuestDate(today)){if(!quest.getCode().equals(code))continue;UserQuestEntity progress=userQuests.findByUser_IdAndQuest_Id(user.getId(),quest.getId()).orElseGet(()->userQuests.save(new UserQuestEntity(user,quest)));if(progress.isCompleted())continue;progress.setProgressCount(Math.min(quest.getTargetCount(),progress.getProgressCount()+count));if(progress.getProgressCount()>=quest.getTargetCount()){progress.complete();user.setXp(user.getXp()+multiplyXp(user.getId(),quest.getRewardXp()));user.setCoins(user.getCoins()+multiplyCoins(user.getId(),quest.getRewardCoins()));}}}
 private int multiplyXp(Long userId,int amount){return userRewards.existsByUser_IdAndItem_Code(userId,"double-xp")?amount*2:amount;}
 private int multiplyCoins(Long userId,int amount){return userRewards.existsByUser_IdAndItem_Code(userId,"double-coins")?amount*2:amount;}
 public void awardMilestoneBadges(UserEntity user){award(user,"FIRST_STUDY","First Steps","Complete your first study activity",user.getXp()>=10);award(user,"XP_500","Scholar","Earn 500 XP",user.getXp()>=500);award(user,"STREAK_7","One Week Strong","Reach a 7 day guild streak",memberships.findByUser_Id(user.getId()).stream().anyMatch(m->m.getBestStreak()>=7));}
 private void award(UserEntity user,String code,String name,String description,boolean earned){if(earned&&!badges.existsByUser_IdAndCode(user.getId(),code))badges.save(new BadgeEntity(user,code,name,description));}
 @Transactional public List<QuestEntity> today(){
  LocalDate today=LocalDate.now();
  var study=quests.findByQuestDateAndCode(today,"STUDY").orElse(null);
  if(study==null){
   quests.save(new QuestEntity("STUDY","Study for 10 minutes","Use the study timer for ten minutes",10,20,10,today));
  }else if(study.getTargetCount()!=10){
   study.setName("Study for 10 minutes");
   study.setDescription("Use the study timer for ten minutes");
   study.setTargetCount(10);
   quests.save(study);
   var oldProgress=userQuests.findByQuest_Id(study.getId());
   oldProgress.forEach(UserQuestEntity::reset);
   userQuests.saveAll(oldProgress);
  }
  for(String[] spec:new String[][]{{"QUIZ","Quiz yourself","Complete a quiz session","30","15"},{"CARDS","Review flashcards","Review a shared flashcard deck","15","8"}}){
   if(quests.findByQuestDateAndCode(today,spec[0]).isEmpty())
    quests.save(new QuestEntity(spec[0],spec[1],spec[2],1,Integer.parseInt(spec[3]),Integer.parseInt(spec[4]),today));
  }
  return quests.findByQuestDate(today);
 }
 public List<Map<String,Object>> questProgress(Long userId){user(userId);return today().stream().map(q->{var p=userQuests.findByUser_IdAndQuest_Id(userId,q.getId()).orElse(null);Map<String,Object> m=new LinkedHashMap<>();Map<String,Object> detail=new LinkedHashMap<>();detail.put("id",q.getId());detail.put("code",q.getCode());detail.put("name",q.getName());detail.put("description",q.getDescription());detail.put("targetCount",q.getTargetCount());detail.put("rewardXp",q.getRewardXp());detail.put("rewardCoins",q.getRewardCoins());m.put("quest",detail);m.put("progress",p==null?0:p.getProgressCount());m.put("completed",p!=null&&p.isCompleted());return m;}).toList();}
 public List<Map<String,Object>> badges(Long userId){user(userId);return badges.findByUser_IdOrderByEarnedAtDesc(userId).stream().map(b->{Map<String,Object> m=new LinkedHashMap<>();m.put("id",b.getId());m.put("code",b.getCode());m.put("name",b.getName());m.put("description",b.getDescription());m.put("earnedAt",b.getEarnedAt());return m;}).toList();}
 public Map<String,Object> dashboard(Long userId){UserEntity u=user(userId);List<GuildMembersEntity> gs=memberships.findByUser_Id(userId);int streak=gs.stream().mapToInt(GuildMembersEntity::getCurrentStreak).max().orElse(0);Map<String,Object> m=new LinkedHashMap<>();m.put("userId",u.getId());m.put("xp",u.getXp());m.put("level",u.getXp()/500+1);m.put("coins",u.getCoins());m.put("currentStreak",streak);m.put("bestStreak",gs.stream().mapToInt(GuildMembersEntity::getBestStreak).max().orElse(0));m.put("groupStreak",gs.stream().map(GuildMembersEntity::getGuild).mapToInt(GuildEntity::getCurrentStreak).max().orElse(0));m.put("bestGroupStreak",gs.stream().map(GuildMembersEntity::getGuild).mapToInt(GuildEntity::getBestStreak).max().orElse(0));m.put("badges",badges(userId));m.put("quests",questProgress(userId));return m;}
 public List<Map<String,Object>> leaderboard(List<UserEntity> users){return users.stream().limit(100).map(u->{Map<String,Object> m=new LinkedHashMap<>();m.put("userId",u.getId());m.put("username",u.getUsername());m.put("xp",u.getXp());m.put("level",u.getXp()/500+1);m.put("avatarUrl",u.getAvatarUrl());return m;}).toList();}
 public List<Map<String,Object>> weeklyLeaderboard(List<UserEntity> users){LocalDate monday=LocalDate.now().with(java.time.temporal.TemporalAdjusters.previousOrSame(java.time.DayOfWeek.MONDAY));var totals=xpActivities.findByEarnedAtGreaterThanEqualAndEarnedAtLessThan(monday.atStartOfDay(),monday.plusWeeks(1).atStartOfDay()).stream().collect(java.util.stream.Collectors.groupingBy(row->row.getUser().getId(),java.util.stream.Collectors.summingLong(XpActivityEntity::getAmount)));return users.stream().map(u->{Map<String,Object> row=new LinkedHashMap<>();row.put("userId",u.getId());row.put("username",u.getUsername());row.put("xp",totals.getOrDefault(u.getId(),0L));row.put("level",u.getXp()/500+1);row.put("avatarUrl",u.getAvatarUrl());return row;}).sorted(Comparator.comparingLong(row->-((Number)row.get("xp")).longValue())).limit(100).toList();}
}
