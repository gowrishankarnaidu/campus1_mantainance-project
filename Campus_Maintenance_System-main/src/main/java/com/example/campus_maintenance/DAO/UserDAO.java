package com.example.campus_maintenance.DAO;

import java.util.List;

import org.springframework.stereotype.Component;

import com.example.campus_maintenance.Model.UserEntity;
import com.example.campus_maintenance.Repository.UserRepository;

@Component
public class UserDAO {
    public final UserRepository repository;
    public UserDAO(UserRepository repository)
    {
        this.repository=repository;
    }

    public UserEntity addUsers(UserEntity entity)
    {
        return repository.save(entity);
    }

    public List<UserEntity> showAllUsers()
    {
        return repository.findAll();
    }
    
    public UserEntity getUserById(int userId)
    {
        return repository.findById(userId).get();
    }

    public UserEntity updateUserById(int userId , UserEntity entity)
    {
        UserEntity oldData = repository.findById(userId).orElseThrow();
        oldData.setName(entity.getName());
        oldData.setEmail(entity.getEmail());
        oldData.setPassword(entity.getPassword());
        oldData.setPhone(entity.getPhone());
        oldData.setRole(entity.getRole());
        oldData.setDepartmentId(entity.getDepartmentId());
        return repository.save(oldData);
    }

    public void deleteUserById(int userId)
    {
        repository.deleteById(userId);
    }

    public List<UserEntity> getUserByRole(String role)
    {
        return repository.findByRole(role);
    }

    public List<UserEntity> getUserByDepartmentId(int departmentId)
    {
        return repository.findByDepartmentId(departmentId);
    }
}
