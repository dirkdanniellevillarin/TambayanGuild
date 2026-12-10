package com.backand.tambayanguild.service;

import com.backand.tambayanguild.entity.ChatMessageEntity;
import com.backand.tambayanguild.repository.ChatMessageRepository;
import com.backand.tambayanguild.repository.GuildRepository;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service public class ChatService {
 private final ChatMessageRepository messages;private final GuildRepository guilds;private final ProgressService progress;
 public ChatService(ChatMessageRepository messages,GuildRepository guilds,ProgressService progress){this.messages=messages;this.guilds=guilds;this.progress=progress;}
 public ChatPage history(Long guildId,Long userId,Long beforeId,Long afterId,Integer requestedLimit){
  progress.requireMember(guildId,userId);
  int limit=requestedLimit==null?15:Math.max(1,Math.min(requestedLimit,15));
  var pageable=PageRequest.of(0,limit+1);
  if(afterId!=null){var changed=new java.util.LinkedHashMap<Long,ChatMessageView>();messages.findByGuild_IdAndIdGreaterThanOrderByIdAsc(guildId,afterId,PageRequest.of(0,limit)).stream().map(row->ChatMessageView.from(row,userId)).forEach(row->changed.put(row.id(),row));messages.findByGuild_IdAndUnsentAtIsNotNullOrderByIdAsc(guildId).stream().map(row->ChatMessageView.from(row,userId)).forEach(row->changed.put(row.id(),row));var updates=changed.values().stream().sorted(java.util.Comparator.comparing(ChatMessageView::id)).toList();return new ChatPage(updates,false);}
  var rows=beforeId==null?messages.findByGuild_IdOrderByIdDesc(guildId,pageable):messages.findByGuild_IdAndIdLessThanOrderByIdDesc(guildId,beforeId,pageable);
  boolean hasMore=rows.size()>limit;
  if(hasMore)rows=rows.subList(0,limit);
  java.util.Collections.reverse(rows);
  return new ChatPage(rows.stream().map(row->ChatMessageView.from(row,userId)).toList(),hasMore);
 }
 @Transactional public ChatMessageEntity send(Long guildId,Long userId,String content){if(content==null||content.isBlank()||content.length()>2000)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Message must contain 1 to 2000 characters");var member=progress.requireMember(guildId,userId);var guild=guilds.findById(guildId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Guild not found"));return messages.save(new ChatMessageEntity(guild,member.getUser(),content.trim()));}
 @Transactional public void unsend(Long guildId,Long userId,Long messageId){progress.requireMember(guildId,userId);var message=messages.findById(messageId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Message not found"));if(!message.getGuildId().equals(guildId))throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Message not found");if(!message.getUserId().equals(userId))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"You can only unsend your own messages");if(!message.isUnsent()){message.unsend();messages.save(message);}}
 public record ChatPage(List<ChatMessageView> messages,boolean hasMore){}
 public record ChatMessageView(Long id,Long guildId,Long userId,String username,String avatarUrl,String content,java.time.LocalDateTime sentAt,boolean unsent,boolean ownMessage){static ChatMessageView from(ChatMessageEntity row,Long viewerId){return new ChatMessageView(row.getId(),row.getGuildId(),row.getUserId(),row.getUsername(),row.getAvatarUrl(),row.getContent(),row.getSentAt(),row.isUnsent(),row.getUserId().equals(viewerId));}}
}
