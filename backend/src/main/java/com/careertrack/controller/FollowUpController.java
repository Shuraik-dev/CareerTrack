package com.careertrack.controller;

import com.careertrack.dto.FollowUpRequest;
import com.careertrack.dto.FollowUpResponse;
import com.careertrack.service.FollowUpService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/followups")
public class FollowUpController {

    private final FollowUpService followUpService;

    public FollowUpController(FollowUpService followUpService) {
        this.followUpService = followUpService;
    }

    @GetMapping
    public ResponseEntity<List<FollowUpResponse>> getAll() {
        return ResponseEntity.ok(followUpService.getAll());
    }

    @PostMapping
    public ResponseEntity<FollowUpResponse> create(@Valid @RequestBody FollowUpRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(followUpService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FollowUpResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody FollowUpRequest request
    ) {
        return ResponseEntity.ok(followUpService.update(id, request));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<FollowUpResponse> toggleComplete(@PathVariable Long id) {
        return ResponseEntity.ok(followUpService.toggleComplete(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        followUpService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
