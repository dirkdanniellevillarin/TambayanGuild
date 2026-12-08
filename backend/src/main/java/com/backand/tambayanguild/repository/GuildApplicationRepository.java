package com.backand.tambayanguild.repository;

import com.backand.tambayanguild.entity.GuildApplicationEntity;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GuildApplicationRepository extends JpaRepository<GuildApplicationEntity, Long> {
    Optional<GuildApplicationEntity> findByGuild_IdAndUser_Id(Long guildId, Long userId);
    List<GuildApplicationEntity> findByGuild_IdAndStatusOrderByRequestedAtAsc(Long guildId, String status);
    Optional<GuildApplicationEntity> findByIdAndGuild_Id(Long id, Long guildId);
    void deleteByGuild_Id(Long guildId);
}
