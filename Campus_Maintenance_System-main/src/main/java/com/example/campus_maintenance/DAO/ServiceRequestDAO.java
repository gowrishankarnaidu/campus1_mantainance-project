package com.example.campus_maintenance.DAO;

import java.util.List;

import org.springframework.stereotype.Component;

import com.example.campus_maintenance.Model.ServiceRequestEntity;
import com.example.campus_maintenance.Repository.ServiceRequestRepository;

@Component
public class ServiceRequestDAO {
    public final ServiceRequestRepository repository;

    public ServiceRequestDAO(ServiceRequestRepository repository) {
        this.repository = repository;
    }

    public ServiceRequestEntity getServiceRequest(ServiceRequestEntity serviceRequest) {
        return repository.save(serviceRequest);
    }

    public List<ServiceRequestEntity> getAllServiceRequest() {
        return repository.findAll();

    }

    public ServiceRequestEntity getServiceRequestById(int requestId) {
        return repository.findById(requestId).get();
    }

    public ServiceRequestEntity updateServiceRequestById(int requestId, ServiceRequestEntity entity) {
        ServiceRequestEntity oldData = repository.findById(requestId).orElseThrow();
        oldData.setTitle(entity.getTitle());
        oldData.setDescription(entity.getDescription());
        oldData.setPriority(entity.getPriority());
        oldData.setStatus(entity.getStatus());
        oldData.setUserId(entity.getUserId());
        oldData.setAssetId(entity.getAssetId());
        oldData.setTechnicianId(entity.getTechnicianId());
        oldData.setCreatedAt(entity.getCreatedAt());
        oldData.setResolvedAt(entity.getResolvedAt());
        return repository.save(oldData);
    }

    public void deleteServiceRequestById(int requestId) {
        repository.deleteById(requestId);
    }

    public List<ServiceRequestEntity> getServiceRequestByUserId(int userId) {
        return repository.findByUserId(userId);
    }

    public List<ServiceRequestEntity> getServiceRequestByStatus(String status) {
        return repository.findAllByStatus(status);
    }

    public List<ServiceRequestEntity> getServiceRequestByPriority(String priority) {
        return repository.findAllByPriority(priority);
    }

   public ServiceRequestEntity updateByTechnicianId(int requestId, int technicianId) {

    ServiceRequestEntity oldData = repository.findById(requestId).orElseThrow();

    oldData.setTechnicianId(technicianId);

    return repository.save(oldData);
}


   public ServiceRequestEntity updateByStatus(int requestId, String status) {

    ServiceRequestEntity oldData = repository.findById(requestId)
        .orElseThrow(() -> new RuntimeException(
            "Service Request not found with ID: " + requestId
        ));

    oldData.setStatus(status);

    return repository.save(oldData);
}

}