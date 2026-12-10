package com.backand.tambayanguild.repository;
import com.backand.tambayanguild.entity.ChatMessageEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Pageable;
import java.util.List;
public interface ChatMessageRepository extends JpaRepository<ChatMessageEntity,Long> {
 List<ChatMessageEntity> findByGuild_IdOrderByIdDesc(Long guildId, Pageable pageable);
 List<ChatMessageEntity> findByGuild_IdAndIdLessThanOrderByIdDesc(Long guildId, Long beforeId, Pageable pageable);
 List<ChatMessageEntity> findByGuild_IdAndIdGreaterThanOrderByIdAsc(Long guildId, Long afterId, Pageable pageable);
 List<ChatMessageEntity> findByGuild_IdAndUnsentAtIsNotNullOrderByIdAsc(Long guildId);
 List<ChatMessageEntity> findByGuild_Id(Long guildId);
}
