package com.example.campus_maintenance.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.campus_maintenance.DAO.ServiceRequestDAO;
import com.example.campus_maintenance.Model.ServiceRequestEntity;

@Service
public class ServiceRequestService {
    public final ServiceRequestDAO dao;

    public ServiceRequestService(ServiceRequestDAO dao) {
        this.dao = dao;
    }

    public ServiceRequestEntity addServiceRequest(ServiceRequestEntity entity) {
        return dao.getServiceRequest(entity);
    }

    public List<ServiceRequestEntity> getServiceRequest() {
        return dao.getAllServiceRequest();
    }

    public ServiceRequestEntity getServiceById(int requestId) {
        return dao.getServiceRequestById(requestId);
    }

    public ServiceRequestEntity updateServiceById(int requestId, ServiceRequestEntity entity) {
        return dao.updateServiceRequestById(requestId, entity);
    }

    public void deleteServiceById(int requestId) {
        dao.deleteServiceRequestById(requestId);
    }

    public List<ServiceRequestEntity> getRequestByUserId(int userId) {
        return dao.getServiceRequestByUserId(userId);
    }

    public List<ServiceRequestEntity> getRequestByStatus(String status) {
        return dao.getServiceRequestByStatus(status);
    }

    public List<ServiceRequestEntity> getRequestByPriority(String priority) {
        return dao.getServiceRequestByPriority(priority);
    }

    public ServiceRequestEntity updateTechnicianId(int requestId, int technicianId)
    {
        return dao.updateByTechnicianId(requestId,technicianId);
    }

    public ServiceRequestEntity updateAtStatus(int requestId, String status)
    {
        return dao.updateByStatus(requestId, status);
    }
}
