package com.example.campus_maintenance.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.campus_maintenance.Model.MaintenanceEntity;

public interface MaintenanceRepository extends JpaRepository<MaintenanceEntity, Integer>
{
    List<MaintenanceEntity> findByRequestId(int requestId);
}
