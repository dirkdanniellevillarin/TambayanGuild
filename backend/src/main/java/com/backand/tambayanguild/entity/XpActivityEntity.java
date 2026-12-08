package com.backand.tambayanguild.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "xp_activities", indexes = @Index(name = "idx_xp_activity_date", columnList = "earned_at"))
public class XpActivityEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserEntity user;

    @Column(nullable = false)
    private long amount;

    @Column(name = "earned_at", nullable = false)
    private LocalDateTime earnedAt;

    @Column(name = "source_key", unique = true, length = 100)
    private String sourceKey;

    public XpActivityEntity() {}

    public XpActivityEntity(UserEntity user, long amount) {
        this.user = user;
        this.amount = amount;
        this.earnedAt = LocalDateTime.now();
    }

    public XpActivityEntity(UserEntity user, long amount, String sourceKey) {
        this(user, amount);
        this.sourceKey = sourceKey;
    }

    public Long getId() { return id; }
    public UserEntity getUser() { return user; }
    public long getAmount() { return amount; }
    public LocalDateTime getEarnedAt() { return earnedAt; }
    public String getSourceKey() { return sourceKey; }
}
