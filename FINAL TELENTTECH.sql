/* =========================================
   MASTER DATABASE SCRIPT
   Employee Management System
   ========================================= */

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* =========================================
   1. STATE TABLE
   ========================================= */

CREATE TABLE State
(
    StateId INT PRIMARY KEY IDENTITY(1,1),
    StateName VARCHAR(100) NOT NULL
);
GO

/* =========================================
   2. CITY TABLE
   ========================================= */

CREATE TABLE City
(
    CityId INT PRIMARY KEY IDENTITY(1,1),
    CityName VARCHAR(100) NOT NULL,
    StateId INT NOT NULL,

    CONSTRAINT FK_City_State
    FOREIGN KEY (StateId) REFERENCES State(StateId)
);
GO

/* =========================================
   3. SKILL TABLE
   ========================================= */

CREATE TABLE Skill
(
    SkillId INT PRIMARY KEY IDENTITY(1,1),
    SkillName VARCHAR(100) NOT NULL
);
GO

/* =========================================
   4. DEPARTMENT TABLE
   ========================================= */

CREATE TABLE Department
(
    DepartmentId INT PRIMARY KEY IDENTITY(1,1),
    DepartmentName VARCHAR(100) NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1
);
GO

/* =========================================
   5. USERS TABLE
   ========================================= */

CREATE TABLE Users
(
    UserId INT PRIMARY KEY IDENTITY(1,1),
    Name VARCHAR(30) NOT NULL,
    Email VARCHAR(120) NOT NULL UNIQUE,
    Password VARCHAR(100) NOT NULL,
    Role VARCHAR(20) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE()
);
GO

INSERT INTO Users (Name, Email, Password, Role)
VALUES ('Super Admin','superadmin@gmail.com','Super@1234','admin');
GO

/* =========================================
   6. EMPLOYEE TABLE
   ========================================= */

CREATE TABLE Employee
(
    EmployeeId INT PRIMARY KEY IDENTITY(1,1),
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Email VARCHAR(120) NOT NULL UNIQUE,
    PhoneNumber VARCHAR(15) NOT NULL,
    DepartmentId INT NOT NULL,
    StateId INT NOT NULL,
    CityId INT NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    JoinDate DATETIME NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_Employee_Department
        FOREIGN KEY (DepartmentId) REFERENCES Department(DepartmentId),

    CONSTRAINT FK_Employee_State
        FOREIGN KEY (StateId) REFERENCES State(StateId),

    CONSTRAINT FK_Employee_City
        FOREIGN KEY (CityId) REFERENCES City(CityId)
);
GO

/* =========================================
   7. EMPLOYEE SKILL MAPPING TABLE
   ========================================= */

CREATE TABLE EmployeeSkillMapping
(
    EmployeeId INT,
    SkillId INT,

    PRIMARY KEY(EmployeeId, SkillId),

    CONSTRAINT FK_Mapping_Employee
        FOREIGN KEY (EmployeeId)
        REFERENCES Employee(EmployeeId)
        ON DELETE CASCADE,

    CONSTRAINT FK_Mapping_Skill
        FOREIGN KEY (SkillId)
        REFERENCES Skill(SkillId)
);
GO

/* =========================================
   STORED PROCEDURES
   ========================================= */

/* ---------- LOGIN ---------- */

CREATE PROCEDURE sp_LoginUser
@email VARCHAR(120),
@password VARCHAR(100)
AS
BEGIN
    SELECT *
    FROM Users
    WHERE Email=@email AND Password=@password;
END
GO

/* ---------- STATES ---------- */

CREATE PROCEDURE sp_GetStates
AS
BEGIN
    SET NOCOUNT ON;

    SELECT StateId, StateName
    FROM State;
END
GO

/* ---------- CITIES ---------- */

CREATE PROCEDURE sp_GetCitiesByState
@StateId INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CityId, CityName
    FROM City
    WHERE StateId=@StateId;
END
GO

/* ---------- SKILLS ---------- */

CREATE PROCEDURE sp_GetSkills
AS
BEGIN
    SET NOCOUNT ON;

    SELECT SkillId, SkillName
    FROM Skill;
END
GO

/* ---------- DEPARTMENT INSERT ---------- */

CREATE PROCEDURE sp_InsertDepartment
@DepartmentName VARCHAR(100)
AS
BEGIN
    INSERT INTO Department(DepartmentName)
    VALUES(@DepartmentName);
END
GO

/* ---------- GET ALL DEPARTMENTS ---------- */

CREATE PROCEDURE sp_GetAllDepartments
AS
BEGIN
    SELECT *
    FROM Department;
END
GO

/* ---------- GET ACTIVE DEPARTMENTS ---------- */

CREATE PROCEDURE sp_GetAllActiveDepartment
AS
BEGIN
    SELECT *
    FROM Department
    WHERE IsActive=1;
END
GO

/* ---------- TOGGLE STATUS ---------- */

CREATE PROCEDURE sp_ToggleDepartmentStatus
@DepartmentId INT
AS
BEGIN
    UPDATE Department
    SET IsActive =
        CASE
            WHEN IsActive=1 THEN 0
            ELSE 1
        END
    WHERE DepartmentId=@DepartmentId;
END
GO

/* ---------- DELETE DEPARTMENT ---------- */

CREATE PROCEDURE sp_DeleteDepartment
@DepartmentId INT
AS
BEGIN
    DELETE FROM Department
    WHERE DepartmentId=@DepartmentId;
END
GO

/* ---------- UPDATE DEPARTMENT ---------- */

CREATE PROCEDURE sp_UpdateDepartment
@DepartmentId INT,
@DepartmentName VARCHAR(100)
AS
BEGIN
    UPDATE Department
    SET DepartmentName=@DepartmentName
    WHERE DepartmentId=@DepartmentId;
END
GO

/* ---------- ADD EMPLOYEE ---------- */

CREATE PROCEDURE sp_AddEmployee
(
@FirstName VARCHAR(50),
@LastName VARCHAR(50),
@Email VARCHAR(120),
@PhoneNumber VARCHAR(15),
@DepartmentId INT,
@StateId INT,
@CityId INT
)
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM Employee WHERE Email=@Email)
    BEGIN
        SELECT 'EmailAlreadyExists' AS Message;
        RETURN;
    END

    INSERT INTO Employee
    (
        FirstName,
        LastName,
        Email,
        PhoneNumber,
        DepartmentId,
        StateId,
        CityId
    )
    VALUES
    (
        @FirstName,
        @LastName,
        @Email,
        @PhoneNumber,
        @DepartmentId,
        @StateId,
        @CityId
    );

    SELECT CAST(SCOPE_IDENTITY() AS VARCHAR(20)) AS Message;
END
GO

/* ---------- GET ALL EMPLOYEES ---------- */

CREATE PROCEDURE sp_GetAllEmployees
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        E.EmployeeId,
        E.FirstName,
        E.LastName,
        E.Email,
        E.PhoneNumber,
        D.DepartmentName,
        S.StateName,
        C.CityName,

        (SELECT STRING_AGG(SK.SkillName, ', ')
         FROM EmployeeSkillMapping ESM
         JOIN Skill SK ON SK.SkillId=ESM.SkillId
         WHERE ESM.EmployeeId=E.EmployeeId) AS SkillName,

        E.IsActive,
        E.JoinDate

    FROM Employee E
    LEFT JOIN Department D ON E.DepartmentId=D.DepartmentId
    LEFT JOIN State S ON E.StateId=S.StateId
    LEFT JOIN City C ON E.CityId=C.CityId;
END
GO

/* ---------- GET ACTIVE EMPLOYEES ---------- */

CREATE PROCEDURE sp_GetActiveEmployees
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        E.EmployeeId,
        E.FirstName,
        E.LastName,
        E.Email,
        E.PhoneNumber,
        D.DepartmentName,
        S.StateName,
        C.CityName,

        (SELECT STRING_AGG(SK.SkillName, ', ')
         FROM EmployeeSkillMapping ESM
         JOIN Skill SK ON SK.SkillId=ESM.SkillId
         WHERE ESM.EmployeeId=E.EmployeeId) AS SkillName,

        E.IsActive,
        E.JoinDate

    FROM Employee E
    LEFT JOIN Department D ON E.DepartmentId=D.DepartmentId
    LEFT JOIN State S ON E.StateId=S.StateId
    LEFT JOIN City C ON E.CityId=C.CityId

    WHERE E.IsActive=1;
END
GO

/* ---------- DASHBOARD ---------- */

CREATE PROCEDURE sp_GetDashboardCounts
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        (SELECT COUNT(*) FROM Employee) AS TotalEmployees,
        (SELECT COUNT(*) FROM Employee WHERE IsActive=1) AS ActiveEmployees,
        (SELECT COUNT(*) FROM Department) AS TotalDepartments,
        (SELECT COUNT(*) FROM Department WHERE IsActive=1) AS ActiveDepartments;
END
GO




CREATE PROCEDURE sp_GetEmployeeById
(
    @EmployeeId INT
)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        E.EmployeeId,
        E.FirstName,
        E.LastName,
        E.Email,
        E.PhoneNumber,
        E.DepartmentId,
        E.StateId,
        E.CityId,

        -- returning skill ids
        (
            SELECT STRING_AGG(CAST(ESM.SkillId AS VARCHAR), ',')
            FROM EmployeeSkillMapping ESM
            WHERE ESM.EmployeeId = E.EmployeeId
        ) AS SkillIds,

        E.IsActive,
        E.JoinDate

    FROM Employee E
    WHERE E.EmployeeId = @EmployeeId

END
GO


CREATE PROCEDURE sp_UpdateEmployee
(
    @EmployeeId INT,
    @FirstName VARCHAR(50),
    @LastName VARCHAR(50),
    @Email VARCHAR(120),
    @PhoneNumber VARCHAR(15),
    @DepartmentId INT,
    @StateId INT,
    @CityId INT,
    @SkillIds VARCHAR(MAX)
)
AS
BEGIN
    SET NOCOUNT ON;

    -- update employee
    UPDATE Employee
    SET
        FirstName = @FirstName,
        LastName = @LastName,
        Email = @Email,
        PhoneNumber = @PhoneNumber,
        DepartmentId = @DepartmentId,
        StateId = @StateId,
        CityId = @CityId
    WHERE EmployeeId = @EmployeeId;


    -- remove old skills
    DELETE FROM EmployeeSkillMapping
    WHERE EmployeeId = @EmployeeId;


    -- insert new skills
    INSERT INTO EmployeeSkillMapping(EmployeeId, SkillId)
    SELECT 
        @EmployeeId,
        value
    FROM STRING_SPLIT(@SkillIds, ',')

END
GO



CREATE PROCEDURE sp_AddDepartment
(
    @DepartmentName VARCHAR(100),
    @IsActive BIT
)
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS
    (
        SELECT 1 
        FROM Department 
        WHERE DepartmentName = @DepartmentName
    )
    BEGIN
        SELECT 'DepartmentAlreadyExists' AS Message;
        RETURN;
    END

    INSERT INTO Department
    (
        DepartmentName,
        IsActive
    )
    VALUES
    (
        @DepartmentName,
        @IsActive
    );

    SELECT 'Success' AS Message;
END
GO


CREATE PROCEDURE sp_GetDepartmentById
(
    @DepartmentId INT
)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        DepartmentId,
        DepartmentName,
        IsActive
    FROM Department
    WHERE DepartmentId = @DepartmentId;
END
GO


CREATE PROCEDURE sp_UpdateDepartment
(
    @DepartmentId INT,
    @DepartmentName VARCHAR(100),
    @IsActive BIT
)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE Department
    SET
        DepartmentName = @DepartmentName,
        IsActive = @IsActive
    WHERE DepartmentId = @DepartmentId;

END
GO