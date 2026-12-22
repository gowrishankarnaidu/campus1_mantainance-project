package com.example.campus_maintenance.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.campus_maintenance.Model.ServiceRequestEntity;
import com.example.campus_maintenance.Service.ServiceRequestService;

@CrossOrigin(origins="*")
@RestController
@RequestMapping("/service")
public class ServiceRequestController {
    public final ServiceRequestService service;

    public ServiceRequestController(ServiceRequestService service) {
        this.service = service;
    }

    @PostMapping("/add")
    public ServiceRequestEntity addRequest(@RequestBody ServiceRequestEntity entity) {
        return service.addServiceRequest(entity);
    }

    @GetMapping("/getAll")
    public List<ServiceRequestEntity> getAllRequests() {
        return service.getServiceRequest();
    }

    @GetMapping("/getById/{requestId}")
    public ServiceRequestEntity getById(@PathVariable int requestId) {
        return service.getServiceById(requestId);
    }

    @PutMapping("/update/{requestId}")
    public ServiceRequestEntity updateRequest(@PathVariable int requestId,
                                              @RequestBody ServiceRequestEntity entity) {
        return service.updateServiceById(requestId, entity);
    }

    @DeleteMapping("/delete/{requestId}")
    public String deleteRequestById(@PathVariable int requestId) {
        try {
            service.deleteServiceById(requestId);
            return "Deleted Successfully";
        } catch (Exception e) {
            return "Error";
        }
    }

    @GetMapping("/user/{userId}")
    public List<ServiceRequestEntity> getRequestsUserId(@PathVariable int userId) {
        return service.getRequestByUserId(userId);
    }

    @GetMapping("/status/{status}")
    public List<ServiceRequestEntity> getRequestsByStatus(@PathVariable String status) {
        return service.getRequestByStatus(status);
    }

    @GetMapping("/priority/{priority}")
    public List<ServiceRequestEntity> getPriority(@PathVariable String priority) {
        return service.getRequestByPriority(priority);
    }

   @PutMapping("/upd/{requestId}/{technicianId}")
    public ServiceRequestEntity updateByTechId(@PathVariable int requestId,
                                               @PathVariable int technicianId) {
    return service.updateTechnicianId(requestId, technicianId);
    }

    @PutMapping("/{requestId}/status/{status}")
    public ServiceRequestEntity updateStatus(@PathVariable int requestId,
                                            @PathVariable String status) {

    return service.updateAtStatus(requestId, status);
}
}
