package com.example.campus_maintenance.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.campus_maintenance.Model.AssetEntity;

public interface AssetRepository extends JpaRepository<AssetEntity, Integer> {
    List<AssetEntity> findByDepartmentId(int departmentId);
    List<AssetEntity> findByAssetType(String assetType);
    List<AssetEntity> findByAssetStatus(String assetStatus);
}
