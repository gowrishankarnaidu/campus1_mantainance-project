package com.example.campus_maintenance.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.campus_maintenance.DAO.DepartmentDAO;
import com.example.campus_maintenance.Model.DepartmentEntity;


@Service
public class DepartmentService {
    public final DepartmentDAO departmentDAO;

    public DepartmentService(DepartmentDAO departmentDAO) {
        this.departmentDAO = departmentDAO;
    }

    public DepartmentEntity addDepartment(DepartmentEntity entity) {
        return departmentDAO.savedepartment(entity);
    }

    public List<DepartmentEntity> getAllDepartment() {
        return departmentDAO.getAllDepartments();
    }

    public DepartmentEntity getDepartmentId(int departmentId) {
        return departmentDAO.getDepartmentById(departmentId);
    }

    public DepartmentEntity updateDeptById(int departmentId, DepartmentEntity entity) {
        return departmentDAO.updateDepartmentById(departmentId, entity);
    }

    public void deleteDeptById(int departmentId) {
        departmentDAO.deleteDepartmentById(departmentId);
    }
}
