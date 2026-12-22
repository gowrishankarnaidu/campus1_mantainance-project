package com.example.campus_maintenance.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.campus_maintenance.Model.ServiceRequestEntity;

public interface ServiceRequestRepository extends JpaRepository<ServiceRequestEntity, Integer>
{
   List<ServiceRequestEntity> findByUserId(int userId);
   List<ServiceRequestEntity> findAllByStatus(String status);
   List<ServiceRequestEntity> findAllByPriority(String priority);
}
