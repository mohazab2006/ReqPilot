package com.cira.requirementmanagement;

import org.testcontainers.containers.PostgreSQLContainer;

public final class TestPostgresContainer {

  private static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>("pgvector/pgvector:pg17")
    .withDatabaseName("requirementmanagement_test")
    .withUsername("test")
    .withPassword("test");

  static {
    POSTGRES.start();
  }

  private TestPostgresContainer() {
  }

  public static PostgreSQLContainer<?> getInstance() {
    return POSTGRES;
  }
}