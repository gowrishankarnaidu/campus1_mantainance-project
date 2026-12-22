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

import com.example.campus_maintenance.Model.UserEntity;
import com.example.campus_maintenance.Service.UserService;


@CrossOrigin(origins="*")
@RestController
@RequestMapping("/users")
public class UserController {
    public final UserService service;
    public UserController(UserService service)
    {
        this.service=service;
    }

    @PostMapping("/add")
    public UserEntity saveUSr(@RequestBody UserEntity entity)
    {
        return service.SaveUser(entity);
    }

    @GetMapping("/users")
    public List<UserEntity> getUsers()
    {
        return service.getAllUsers();
    }

    @GetMapping("/user/{userId}")
    public UserEntity getId(@PathVariable int userId)
    {
        return service.getUserId(userId);
    }

    @PutMapping("/update/{userId}")
    public UserEntity updateUser(@PathVariable int userId ,
                                @RequestBody UserEntity entity)
    {
        return service.updateUserId(userId, entity);
    }

    @DeleteMapping("delete/{userId}")
    public String delUserById(@PathVariable int userId)
    {
        try {
            service.deleteUserId(userId);
            return "deleted Successfully";
        } catch (Exception e) {
            return "Error";
        }
    }

    @GetMapping("role/{role}")
    public  List<UserEntity> getByRole(@PathVariable String role)
    {
        return service.getUserRole(role);
    }

    @GetMapping("department/{departmentId}")
    public List<UserEntity> getByDepartmentId(@PathVariable int departmentId)
    {
        return service.getUserDepartmentId(departmentId);
    }
}
