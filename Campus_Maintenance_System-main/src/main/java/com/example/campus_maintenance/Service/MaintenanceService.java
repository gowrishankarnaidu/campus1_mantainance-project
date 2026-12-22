package com.example.campus_maintenance.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.campus_maintenance.DAO.MaintenanceDAO;
import com.example.campus_maintenance.Model.MaintenanceEntity;

@Service
public class MaintenanceService {
    public final MaintenanceDAO dao;

    public MaintenanceService(MaintenanceDAO dao)
    {
        this.dao=dao;
    }

    public MaintenanceEntity getByUpdates(MaintenanceEntity entity)
    {
        return dao.addMaintenanceUpdate(entity);
    }

    public List<MaintenanceEntity> getAllUpdates()
    {
        return dao.getAllMainUpdates();
    }

    public MaintenanceEntity getUpdById(int updateId)
    {
        return dao.getMainUpdatesById(updateId);
    }

    public MaintenanceEntity updateByid(int updateId , MaintenanceEntity entity)
    {
        return dao.updatemaintenanceById(updateId, entity);
    }

    public void deleteById(int updateId)
    {
        dao.deleteUpdatesById(updateId);
    }

    public List<MaintenanceEntity> getRequestId(int requestId)
    {
        return dao.getUpdateByRequestId(requestId);
    }
}
