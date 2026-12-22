package com.example.campus_maintenance.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.campus_maintenance.Model.DepartmentEntity;
import com.example.campus_maintenance.Service.DepartmentService;

@CrossOrigin(origins="*")
@RestController
@RequestMapping("/department")
public class DepartmentController {
    public final DepartmentService service;
    public DepartmentController(DepartmentService service)
    {
        this.service=service;
    }
    @PostMapping("/add")
    public DepartmentEntity Department(@RequestBody DepartmentEntity entity)
    {
        return service.addDepartment(entity);
    }

    @GetMapping("/getAll")
    public List<DepartmentEntity> getDepartments()
    {
        return service.getAllDepartment();
    }

    @GetMapping("/getById/{departmentId}")
    public DepartmentEntity getById(@PathVariable int departmentId)
    {
        return service.getDepartmentId(departmentId);
    }

    @PutMapping("/update/{departmentId}")
    public DepartmentEntity updateDepartment(@PathVariable int departmentId,
                                @RequestBody DepartmentEntity entity)
    {
        return service.updateDeptById(departmentId, entity);
    }

    @DeleteMapping("/delete/{departmentId}")
    public String delDepartmentById(@PathVariable int departmentId)
    {
        try {
            service.deleteDeptById(departmentId);
            return "deleted Successfully";
        } catch (Exception e) {
            return "Error";
        }
    }
}
