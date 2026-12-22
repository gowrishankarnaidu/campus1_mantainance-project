package com.example.campus_maintenance.Service;


import java.util.List;

import org.springframework.stereotype.Service;

import com.example.campus_maintenance.DAO.UserDAO;
import com.example.campus_maintenance.Model.UserEntity;




@Service
public class UserService {
    public final UserDAO dao;

    public UserService(UserDAO dao)
    {
        this.dao=dao;
    }

    public UserEntity SaveUser(UserEntity entity)
    {
        return dao.addUsers(entity);
    }

    public List<UserEntity> getAllUsers()
    {
        return dao.showAllUsers();
    }

    public UserEntity getUserId(int userId)
    {
        return dao.getUserById(userId);
    }

    public UserEntity updateUserId(int userId , UserEntity entity)
    {
        return dao.updateUserById(userId, entity);
    }

    public void deleteUserId(int userId)
    {
        dao.deleteUserById(userId);
    }

    public List<UserEntity> getUserRole(String role)
    {
        return dao.getUserByRole(role);
    }

    public List<UserEntity> getUserDepartmentId(int departmentId)
    {
        return dao.getUserByDepartmentId(departmentId);
    }
}

