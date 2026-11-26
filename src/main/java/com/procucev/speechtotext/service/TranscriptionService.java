package com.procucev.speechtotext.service;

import com.procucev.speechtotext.model.Transcription;
import com.procucev.speechtotext.repository.TranscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@Transactional
public class TranscriptionService {

    private final TranscriptionRepository repository;

    public TranscriptionService(TranscriptionRepository repository) {
        this.repository = repository;
    }

    public Transcription save(String text, String language) {
        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException("Transcription text must not be empty");
        }
        String lang = (language == null || language.isBlank()) ? "en-IN" : language.trim();
        return repository.save(new Transcription(text.trim(), lang));
    }

    @Transactional(readOnly = true)
    public List<Transcription> listAll(String search) {
        if (search != null && !search.isBlank()) {
            return repository.findByTextContainingIgnoreCaseOrderByCreatedAtDesc(search.trim());
        }
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public Transcription getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Transcription not found: " + id));
    }

    public Transcription update(Long id, String text, String language) {
        Transcription existing = getById(id);
        if (text != null && !text.isBlank()) {
            existing.setText(text.trim());
        }
        if (language != null && !language.isBlank()) {
            existing.setLanguage(language.trim());
        }
        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new NoSuchElementException("Transcription not found: " + id);
        }
        repository.deleteById(id);
    }

    public void deleteAll() {
        repository.deleteAll();
    }
}
