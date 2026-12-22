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

import com.example.campus_maintenance.Model.AssetEntity;
import com.example.campus_maintenance.Service.AssetService;

@CrossOrigin(origins="*")
@RestController
@RequestMapping("/asset")
public class AssetController {
    public final AssetService service;

    public AssetController(AssetService service) {
        this.service = service;
    }

    @PostMapping("/add")
    public AssetEntity addAsset(@RequestBody AssetEntity entity) 
    {
        return service.addAsset(entity);
    }

    @GetMapping("/getAll")
    public List<AssetEntity> getAllAssets() 
    {
        return service.getAllAsset();
    }

    @GetMapping("/getById/{assetId}")
    public AssetEntity getById(@PathVariable int assetId) 
    {
        return service.getAssetId(assetId);
    }

    @PutMapping("/update/{assetId}")
    public AssetEntity updateAsset(@PathVariable int assetId,
                                   @RequestBody AssetEntity entity) 
    {
        return service.updateAssetId(assetId, entity);
    }

    @DeleteMapping("/delete/{assetId}")
    public String delAssetById(@PathVariable int assetId) 
    {
        try {
            service.delAssetById(assetId);
            return "deleted Successfully";
        } catch (Exception e) {
            return "Error";
        }
    }

    @GetMapping("/get/{departmentId}")
    public List<AssetEntity> getAssetsById(@PathVariable int departmentId) {
        return service.getAssetDepartmentId(departmentId);
    }

    @GetMapping("/Type/{assetType}")
    public List<AssetEntity> getAssetsByType(@PathVariable String assetType) {
        return service.getAssetsByType(assetType);
    }

    @GetMapping("/Status/{assetStatus}")
    public List<AssetEntity> getAssetsByStatus(@PathVariable String assetStatus) {
        return service.getAssetsStatus(assetStatus);
    }
}
