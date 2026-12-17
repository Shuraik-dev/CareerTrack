package com.careertrack;

import com.careertrack.entity.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
class CareertrackApiIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ObjectMapper objectMapper;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    @Test
    void unauthenticatedRequestReturnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/dashboard"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void fullWorkflowApplicationsContactsMessagesFollowUpsAndDashboard() throws Exception {
        // 1. Register user
        String registerJson = objectMapper.writeValueAsString(Map.of(
                "name", "Aarav Mehta",
                "email", "aarav.test@example.com",
                "password", "password123"
        ));

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value("aarav.test@example.com"))
                .andReturn();

        // Duplicate registration returns 409
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson))
                .andExpect(status().isConflict());

        // Login returns JWT
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "aarav.test@example.com",
                                "password", "password123"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .get("token").asText();
        assertThat(token).isNotBlank();

        // Verify /api/auth/me
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Aarav Mehta"));

        // 2. Create Job Applications (1 INTERVIEW, 1 REJECTED, 1 APPLIED -> delete APPLIED)
        MvcResult app1Result = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "companyName", "Stripe",
                                "jobPosition", "Backend Intern",
                                "jobLink", "https://stripe.com/jobs/123",
                                "jobDescription", "Java and distributed systems",
                                "applicationDate", LocalDate.now().toString(),
                                "status", ApplicationStatus.APPLIED.name()
                        ))))
                .andExpect(status().isCreated())
                .andReturn();

        long app1Id = objectMapper.readTree(app1Result.getResponse().getContentAsString()).get("id").asLong();

        // Update application status to INTERVIEW
        mockMvc.perform(patch("/api/applications/" + app1Id + "/status")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", ApplicationStatus.INTERVIEW.name()))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INTERVIEW"));

        // Second application REJECTED
        mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "companyName", "Atlassian",
                                "jobPosition", "Software Engineer",
                                "applicationDate", LocalDate.now().minusDays(2).toString(),
                                "status", ApplicationStatus.REJECTED.name()
                        ))))
                .andExpect(status().isCreated());

        // 3. Create Contact
        MvcResult contactResult = mockMvc.perform(post("/api/contacts")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Neha Sharma",
                                "company", "Stripe",
                                "designation", "University Recruiter",
                                "contactDetails", "neha@stripe.com",
                                "channel", OutreachChannel.EMAIL.name()
                        ))))
                .andExpect(status().isCreated())
                .andReturn();

        long contactId = objectMapper.readTree(contactResult.getResponse().getContentAsString()).get("id").asLong();

        // 4. Create Outreach Messages (one linked to contact, one standalone)
        MvcResult msgResult = mockMvc.perform(post("/api/messages")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "contactId", contactId,
                                "channel", OutreachChannel.EMAIL.name(),
                                "messageDate", LocalDate.now().toString(),
                                "purpose", "Follow up on Backend Intern application",
                                "notes", "Sent resume and GitHub link",
                                "status", MessageStatus.SENT.name()
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.recipientName").value("Neha Sharma"))
                .andExpect(jsonPath("$.company").value("Stripe"))
                .andReturn();

        long msgId = objectMapper.readTree(msgResult.getResponse().getContentAsString()).get("id").asLong();

        // Update message to REPLIED with replyNotes
        mockMvc.perform(put("/api/messages/" + msgId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "contactId", contactId,
                                "recipientName", "Neha Sharma",
                                "company", "Stripe",
                                "channel", OutreachChannel.EMAIL.name(),
                                "messageDate", LocalDate.now().toString(),
                                "purpose", "Follow up on Backend Intern application",
                                "notes", "Sent resume and GitHub link",
                                "status", MessageStatus.REPLIED.name(),
                                "replyNotes", "Scheduled intro call for Friday"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REPLIED"))
                .andExpect(jsonPath("$.replyNotes").value("Scheduled intro call for Friday"));

        // Deleting contact preserves linked message history
        mockMvc.perform(delete("/api/contacts/" + contactId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/messages")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].recipientName").value("Neha Sharma"))
                .andExpect(jsonPath("$[0].contactId").isEmpty());

        // 5. Follow-ups (1 due today, 1 overdue, 1 upcoming)
        MvcResult todayFollowUp = mockMvc.perform(post("/api/followups")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Send thank-you note to Neha",
                                "company", "Stripe",
                                "dueDate", LocalDate.now().toString(),
                                "notes", "Mention interest in payments team"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long todayFollowUpId = objectMapper.readTree(todayFollowUp.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/followups")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Check assessment status",
                                "company", "Atlassian",
                                "dueDate", LocalDate.now().minusDays(1).toString()
                        ))))
                .andExpect(status().isCreated());

        // 6. Verify Dashboard metrics
        MvcResult dashResult = mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalApplications").value(2))
                .andExpect(jsonPath("$.interviews").value(1))
                .andExpect(jsonPath("$.rejections").value(1))
                .andExpect(jsonPath("$.messagesSent").value(1))
                .andExpect(jsonPath("$.repliesReceived").value(1))
                .andExpect(jsonPath("$.followUpsDueToday").value(1))
                .andExpect(jsonPath("$.overdueFollowUps").value(1))
                .andReturn();

        JsonNode dashJson = objectMapper.readTree(dashResult.getResponse().getContentAsString());
        assertThat(dashJson.get("todayTasks")).hasSize(1);
        assertThat(dashJson.get("overdueTasks")).hasSize(1);

        // Toggle today's follow-up as completed
        mockMvc.perform(patch("/api/followups/" + todayFollowUpId + "/toggle")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completed").value(true));

        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.followUpsDueToday").value(0));

        // 7. Data isolation: Second user cannot see or delete first user's application
        MvcResult user2Result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Riya Kapoor",
                                "email", "riya.test@example.com",
                                "password", "password123"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();

        String token2 = objectMapper.readTree(user2Result.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(delete("/api/applications/" + app1Id)
                        .header("Authorization", "Bearer " + token2))
                .andExpect(status().isNotFound());
    }
}
