package com.example.campus_maintenance.DAO;

import java.util.List;

import org.springframework.stereotype.Component;

import com.example.campus_maintenance.Model.DepartmentEntity;
import com.example.campus_maintenance.Repository.DepartmentRepository;

@Component
public class DepartmentDAO {
    public final DepartmentRepository repository;

    public DepartmentDAO(DepartmentRepository repository) {
        this.repository = repository;
    }

    public DepartmentEntity savedepartment(DepartmentEntity entity) {
        return repository.save(entity);
    }

    public List<DepartmentEntity> getAllDepartments() {
        return repository.findAll();
    }

    public DepartmentEntity getDepartmentById(int departmentId) {
        return repository.findById(departmentId).get();
    }

    public DepartmentEntity updateDepartmentById(int departmentId, DepartmentEntity entity) {
        DepartmentEntity oldData = repository.findById(departmentId).orElseThrow();
        oldData.setDepartmentName(entity.getDepartmentName());
        oldData.setBuilding(entity.getBuilding());
        oldData.setFloor(entity.getFloor());
        return repository.save(oldData);
    }

    public void deleteDepartmentById(int departmentId) {
        repository.deleteById(departmentId);
    }
}
