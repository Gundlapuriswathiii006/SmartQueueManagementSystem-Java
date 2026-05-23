package com.smartqueue.websocket;

import com.smartqueue.dto.QueueDTOs.WebSocketMessage;
import com.smartqueue.service.QueueService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import java.util.Map;

@Controller
@RequiredArgsConstructor
public class WebSocketController {

    private final QueueService queueService;

    @MessageMapping("/queue-update-request")
    @SendTo("/topic/queue-updates")
    public WebSocketMessage handleUpdateRequest() {
        return new WebSocketMessage("QUEUE_UPDATE",
            Map.of("queue", queueService.getActiveQueue(),
                   "stats", queueService.getStats()));
    }
}
