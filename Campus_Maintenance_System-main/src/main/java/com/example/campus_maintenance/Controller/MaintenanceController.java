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

import com.example.campus_maintenance.Model.MaintenanceEntity;
import com.example.campus_maintenance.Service.MaintenanceService;

@CrossOrigin(origins="*")
@RestController
@RequestMapping("/maintenance")
public class MaintenanceController {
    public final MaintenanceService service;

    public MaintenanceController(MaintenanceService service)
    {
        this.service=service;
    }
    
    @PostMapping("/add")
    public MaintenanceEntity getMaintenance(@RequestBody MaintenanceEntity entity)
    {
        return service.getByUpdates(entity);
    }

    @GetMapping("/getAll")
    public List<MaintenanceEntity> showAllUpdates()
    {
        return service.getAllUpdates();
    }

    @GetMapping("getById/{updateId}")
    public MaintenanceEntity getById(@PathVariable int updateId)
    {
        return service.getUpdById(updateId);
    }

    @PutMapping("updt/{updateId}")
    public MaintenanceEntity updById(@PathVariable int updateId ,
                                    @RequestBody MaintenanceEntity entity)
    {
        return service.updateByid(updateId, entity);
    }

    @DeleteMapping("/delete/{updateId}")
    public String deleteId(@PathVariable int updateId)
    {
        try {
            service.deleteById(updateId);
            return "Deleted Successfully";
        } catch (Exception e) {
            return "ERROR";
        }
    }

    @GetMapping("/request/{requestId}")
    public List<MaintenanceEntity> getReqId(@PathVariable int requestId)
    {
        return service.getRequestId(requestId);
    }
}
