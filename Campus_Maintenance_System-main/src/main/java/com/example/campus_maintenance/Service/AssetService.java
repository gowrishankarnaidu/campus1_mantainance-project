package com.example.campus_maintenance.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.campus_maintenance.DAO.AssetDAO;
import com.example.campus_maintenance.Model.AssetEntity;

@Service
public class AssetService {
    public final AssetDAO dao;

    public AssetService(AssetDAO dao) {
        this.dao = dao;
    }

    public AssetEntity addAsset(AssetEntity entity) {
        return dao.saveAsset(entity);
    }

    public List<AssetEntity> getAllAsset() {
        return dao.getAllAssets();
    }

    public AssetEntity getAssetId(int assetId) {
        return dao.getAssetById(assetId);
    }

    public AssetEntity updateAssetId(int assetId, AssetEntity entity) {
        return dao.updateAssetById(assetId, entity);
    }

    public void delAssetById(int assetId) {
        dao.deleteAssetById(assetId);
    }

    public List<AssetEntity> getAssetDepartmentId(int departmentId) {
        return dao.getAssetByDepartmentId(departmentId);
    }

    public List<AssetEntity> getAssetsByType(String assetType) {
        return dao.getAllAssetsByType(assetType);
    }

    public List<AssetEntity> getAssetsStatus(String assetStatus) {
        return dao.getAssetsByType(assetStatus);
    }
}
