package com.cira.requirementmanagement;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DatabaseCleanup {

  @PersistenceContext
  private EntityManager entityManager;

  @Transactional
  public void clean() {
    @SuppressWarnings("unchecked")
    List<String> tableNames = entityManager.createNativeQuery("""
                        select tablename
                        from pg_tables
                        where schemaname = 'public'
                          and tablename not in ('databasechangelog', 'databasechangeloglock')
                        """)
      .getResultList();

    if (tableNames.isEmpty()) {
      return;
    }

    entityManager.createNativeQuery("set session_replication_role = replica").executeUpdate();

    for (String tableName : tableNames) {
      entityManager.createNativeQuery("truncate table " + tableName + " restart identity cascade")
        .executeUpdate();
    }

    entityManager.createNativeQuery("set session_replication_role = DEFAULT").executeUpdate();
  }
}