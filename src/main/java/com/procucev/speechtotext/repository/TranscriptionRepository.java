package com.procucev.speechtotext.repository;

import com.procucev.speechtotext.model.Transcription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TranscriptionRepository extends JpaRepository<Transcription, Long> {

    /** Newest transcriptions first, for the dashboard history. */
    List<Transcription> findAllByOrderByCreatedAtDesc();

    /** Case-insensitive search across the transcribed text. */
    List<Transcription> findByTextContainingIgnoreCaseOrderByCreatedAtDesc(String query);
}
