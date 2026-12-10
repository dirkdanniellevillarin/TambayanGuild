package com.backand.tambayanguild.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Entity @Table(name="chat_messages")
public class ChatMessageEntity {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="guild_id",nullable=false) private GuildEntity guild;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id",nullable=false) private UserEntity user;
    @Column(nullable=false,length=2000) private String content;
    @Column(name="sent_at",nullable=false) private LocalDateTime sentAt;
    @Column(name="unsent_at") private LocalDateTime unsentAt;
    protected ChatMessageEntity() {}
    public ChatMessageEntity(GuildEntity guild,UserEntity user,String content){this.guild=guild;this.user=user;this.content=content;this.sentAt=LocalDateTime.now(ZoneOffset.UTC);}
    public Long getId(){return id;} public Long getGuildId(){return guild.getId();} public Long getUserId(){return user.getId();} public String getUsername(){return user.getUsername();} public String getAvatarUrl(){return user.getAvatarUrl();} public String getContent(){return content;} public LocalDateTime getSentAt(){return sentAt;} public boolean isUnsent(){return unsentAt!=null;}
    public LocalDateTime getUnsentAt(){return unsentAt;}
    public void unsend(){this.content="This message was unsent.";this.unsentAt=LocalDateTime.now(ZoneOffset.UTC);}
}
