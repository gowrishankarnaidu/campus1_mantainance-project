package com.example.campus_maintenance.DAO;

import java.util.List;

import org.springframework.stereotype.Component;

import com.example.campus_maintenance.Model.MaintenanceEntity;
import com.example.campus_maintenance.Repository.MaintenanceRepository;

@Component
public class MaintenanceDAO {

    public final MaintenanceRepository repository;

    public MaintenanceDAO(MaintenanceRepository repository)
    {
        this.repository=repository;
    }
    
    public MaintenanceEntity addMaintenanceUpdate(MaintenanceEntity entity)
    {
        return repository.save(entity);
    }

    public List<MaintenanceEntity> getAllMainUpdates()
    {
        return repository.findAll();
    }

    public MaintenanceEntity getMainUpdatesById(int updateId)
    {
        return repository.findById(updateId).get();
    }

    public MaintenanceEntity updatemaintenanceById(int updateId , MaintenanceEntity entity)
    {
        MaintenanceEntity oldData = repository.findById(updateId).orElseThrow();
        oldData.setRequestId(entity.getRequestId());
        oldData.setTechnicianId(entity.getTechnicianId());
        oldData.setUpdateDescription(entity.getUpdateDescription());
        oldData.setUpdateStatus(entity.getUpdateStatus());
        oldData.setUpdatedAt(entity.getUpdatedAt());
        return repository.save(oldData);
    }

    public void deleteUpdatesById(int updateId)
    {
        repository.deleteById(updateId);
    }

    public List<MaintenanceEntity> getUpdateByRequestId(int requestId)
    {
        return repository.findByRequestId(requestId);
    }
}
