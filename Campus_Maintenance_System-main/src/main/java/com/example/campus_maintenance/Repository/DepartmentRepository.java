package com.example.campus_maintenance.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.campus_maintenance.Model.DepartmentEntity;

public interface DepartmentRepository extends JpaRepository<DepartmentEntity, Integer> {
    
}
