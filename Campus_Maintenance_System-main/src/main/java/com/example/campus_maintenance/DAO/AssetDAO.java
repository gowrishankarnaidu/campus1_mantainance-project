package com.example.campus_maintenance.DAO;

import java.util.List;

import org.springframework.stereotype.Component;

import com.example.campus_maintenance.Model.AssetEntity;
import com.example.campus_maintenance.Repository.AssetRepository;

@Component
public class AssetDAO {
    public final AssetRepository repository;

    public AssetDAO(AssetRepository repository) {
        this.repository = repository;
    }

    public AssetEntity saveAsset(AssetEntity entity) {
        return repository.save(entity);
    }

    public List<AssetEntity> getAllAssets() {
        return repository.findAll();
    }

    public AssetEntity getAssetById(int assetId) {
        return repository.findById(assetId).get();
    }

    public AssetEntity updateAssetById(int assetId, AssetEntity entity) {
        AssetEntity oldData = repository.findById(assetId).orElseThrow();
        oldData.setAssetName(entity.getAssetName());
        oldData.setAssetCode(entity.getAssetCode());
        oldData.setAssetType(entity.getAssetType());
        oldData.setDepartmentId(entity.getDepartmentId());
        oldData.setLocation(entity.getLocation());
        oldData.setPurchaseDate(entity.getPurchaseDate());
        oldData.setAssetStatus(entity.getAssetStatus());
        return repository.save(oldData);
    }

    public void deleteAssetById(int assetId) {
        repository.deleteById(assetId);
    }

    public List<AssetEntity> getAssetByDepartmentId(int departmentId) {
        return repository.findByDepartmentId(departmentId);
    }

    public List<AssetEntity> getAllAssetsByType(String assetType)
    {
        return repository.findByAssetType(assetType);
    }

    public List<AssetEntity> getAssetsByType(String assetStatus) {
        return repository.findByAssetStatus(assetStatus);
    }
}