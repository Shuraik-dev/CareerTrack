package com.careertrack.controller;

import com.careertrack.dto.OutreachMessageRequest;
import com.careertrack.dto.OutreachMessageResponse;
import com.careertrack.entity.MessageStatus;
import com.careertrack.entity.OutreachChannel;
import com.careertrack.service.OutreachMessageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class OutreachMessageController {

    private final OutreachMessageService messageService;

    public OutreachMessageController(OutreachMessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping
    public ResponseEntity<List<OutreachMessageResponse>> getAll(
            @RequestParam(required = false) MessageStatus status,
            @RequestParam(required = false) OutreachChannel channel,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(messageService.getAll(status, channel, search));
    }

    @PostMapping
    public ResponseEntity<OutreachMessageResponse> create(@Valid @RequestBody OutreachMessageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(messageService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OutreachMessageResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody OutreachMessageRequest request
    ) {
        return ResponseEntity.ok(messageService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        messageService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
