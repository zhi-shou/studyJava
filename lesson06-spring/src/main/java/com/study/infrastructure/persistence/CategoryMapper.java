package com.study.infrastructure.persistence;

import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface CategoryMapper {

    @Select("SELECT id, name, sort_order FROM category ORDER BY sort_order ASC, id ASC")
    List<Category> findAll();

    @Select("SELECT id, name, sort_order FROM category WHERE id = #{id}")
    Category findById(Long id);

    @Select("SELECT id, name, sort_order FROM category WHERE name = #{name}")
    Category findByName(String name);

    @Insert("INSERT INTO category (name, sort_order) VALUES (#{name}, #{sortOrder})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Category category);

    @Update("UPDATE category SET name = #{name}, sort_order = #{sortOrder} WHERE id = #{id}")
    int update(Category category);

    @Delete("DELETE FROM category WHERE id = #{id}")
    int deleteById(Long id);

    @Select("SELECT COUNT(*) FROM book WHERE category_id = #{categoryId}")
    int countBooksByCategoryId(Long categoryId);

    @Update("UPDATE book SET category_id = #{targetCategoryId} WHERE category_id = #{sourceCategoryId}")
    int reassignBooks(
            @Param("sourceCategoryId") Long sourceCategoryId,
            @Param("targetCategoryId") Long targetCategoryId
    );
}
