package com.backand.tambayanguild.repository;

import com.backand.tambayanguild.entity.XpActivityEntity;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface XpActivityRepository extends JpaRepository<XpActivityEntity, Long> {
    boolean existsBySourceKey(String sourceKey);

    List<XpActivityEntity> findByEarnedAtGreaterThanEqualAndEarnedAtLessThan(
            LocalDateTime start, LocalDateTime end);
}
