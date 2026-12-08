package com.backand.tambayanguild.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonBackReference;

@Entity
@Table(name = "guilds", uniqueConstraints = @UniqueConstraint(name = "uk_guilds_name", columnNames = "name"))
public class GuildEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Pwede rah maka create ug many guilds ang isa UserEntity pero ang usa ka GuildEntity kay naay usa ra ka owner. Mao nga many to one ni siya.
    @JsonBackReference  // to skip serializing the parent reference on the way back down, stopping the infinite loop
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserEntity owner;

    //GuildEntity name
    @Column(nullable = false, unique = true)
    private String name;

    //GuildEntity description(optional)
    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "guild_image_url", columnDefinition = "TEXT")
    private String guildImageUrl;

    @Column(name = "is_public", nullable = false, columnDefinition = "BOOLEAN NOT NULL DEFAULT TRUE")
    private boolean isPublic = true;

    //GuildEntity creation date
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "invite_code", nullable = false, unique = true, length = 12)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private String inviteCode;

    @Column(name = "current_streak", nullable = false)
    private int currentStreak = 0;

    @Column(name = "best_streak", nullable = false)
    private int bestStreak = 0;

    @Column(name = "last_study_date")
    private java.time.LocalDate lastStudyDate;

    public GuildEntity() {}

    public GuildEntity(UserEntity owner, String name, String description) {
        this.owner = owner;
        this.name = name;
        this.description = description;
        this.createdAt = LocalDateTime.now();
    }

    @PrePersist
    private void setCreationTimeIfMissing() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (inviteCode == null) inviteCode = java.util.UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    public Long getId() { 
        return id; 
    }

    public void setId(Long id) { 
        this.id = id; 
    }

    public UserEntity getOwner() { 
        return owner; 
    }

    public void setOwner(UserEntity owner) { 
        this.owner = owner; 
    }

    public String getName() { 
        return name; 
    }

    public void setName(String name) { 
        this.name = name; 
    }

    public String getDescription() { 
        return description; 
    }

    public String getGuildImageUrl() {
        return guildImageUrl;
    }

    public void setDescription(String description) { 
        this.description = description; 
    }

    public void setGuildImageUrl(String guildImageUrl) {
        this.guildImageUrl = guildImageUrl;
    }

    public boolean getIsPublic() {
        return isPublic;
    }

    public void setIsPublic(boolean isPublic) {
        this.isPublic = isPublic;
    }

    public LocalDateTime getCreatedAt() { 
        return createdAt; 
    }

    public String getInviteCode() { return inviteCode; }
    public void setInviteCode(String inviteCode) { this.inviteCode = inviteCode; }
    public int getCurrentStreak() { return currentStreak; }
    public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }
    public int getBestStreak() { return bestStreak; }
    public void setBestStreak(int bestStreak) { this.bestStreak = bestStreak; }
    public java.time.LocalDate getLastStudyDate() { return lastStudyDate; }
    public void setLastStudyDate(java.time.LocalDate lastStudyDate) { this.lastStudyDate = lastStudyDate; }
    
}
