package com.procucev.speechtotext.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

/**
 * One saved transcription: the text the user spoke, the language it was
 * recognised in, and when it was saved.
 */
@Entity
@Table(name = "transcriptions")
public class Transcription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String text;

    /** BCP-47 language tag, e.g. "en-IN" or "hi-IN". */
    @Column(nullable = false, length = 20)
    private String language;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected Transcription() {
        // JPA
    }

    public Transcription(String text, String language) {
        this.text = text;
        this.language = language;
    }

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
