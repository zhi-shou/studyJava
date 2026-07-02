package com.study.infrastructure.persistence;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface ReaderMapper {

    @Select("SELECT name FROM reader WHERE id = #{id}")
    String findNameById(Long id);

    @Select("SELECT id, name, phone FROM reader WHERE id = #{id}")
    Reader findById(Long id);

    @Insert("INSERT INTO reader (name, phone) VALUES (#{name}, #{phone})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Reader reader);

    @Update("UPDATE reader SET name = #{name}, phone = #{phone} WHERE id = #{id}")
    int update(@Param("id") Long id, @Param("name") String name, @Param("phone") String phone);
}
