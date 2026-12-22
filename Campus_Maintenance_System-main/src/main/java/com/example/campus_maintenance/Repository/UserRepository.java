package com.example.campus_maintenance.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.campus_maintenance.Model.UserEntity;


public interface UserRepository extends JpaRepository<UserEntity, Integer> {
    List<UserEntity> findByRole(String role);
    List<UserEntity> findByDepartmentId(int departmentId);
}
