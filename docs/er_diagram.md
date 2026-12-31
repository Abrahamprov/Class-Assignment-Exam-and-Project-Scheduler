# ER diagram

```mermaid
erDiagram
    Section ||--o{ User : has
    Section ||--o{ ClassSession : has
    Section ||--o{ Exam : has
    Section ||--o{ Assignment : has
    Course ||--o{ ClassSession : has
    Course ||--o{ Exam : has
    Course ||--o{ Assignment : has
    Course ||--o{ Project : has
    Room ||--o{ ClassSession : hosts
    Room ||--o{ Exam : hosts
    User ||--o{ ClassSession : teaches
    User ||--o{ Assignment : creates
    User ||--o{ AssignmentStatus : marks
    Assignment ||--o{ AssignmentStatus : has
    User ||--o{ Project : creates
    User }o--o{ Project : "member of"
    Project ||--o{ Task : has
    User ||--o{ Task : owns
    User ||--o{ Notification : receives
```
