from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Employee Directory API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EmployeeBase(BaseModel):
    full_name: str
    email: str
    role: str
    department: str
    status: str = "Active"
    location: str = "Remote"
    joined_date: str = "2026-01-15"


class EmployeeCreate(EmployeeBase):
    pass


class Employee(EmployeeBase):
    id: int


employees_db: list[Employee] = [
    Employee(
        id=1,
        full_name="Aarav Mehta",
        email="aarav.mehta@company.io",
        role="Staff Backend Engineer",
        department="Engineering",
        status="Active",
        location="Bengaluru",
        joined_date="2024-06-10",
    ),
    Employee(
        id=2,
        full_name="Diya Nair",
        email="diya.nair@company.io",
        role="Lead Product Designer",
        department="Design",
        status="Active",
        location="Mumbai",
        joined_date="2024-09-01",
    ),
    Employee(
        id=3,
        full_name="Rohan Kulkarni",
        email="rohan.k@company.io",
        role="Frontend Architect",
        department="Engineering",
        status="Active",
        location="Remote",
        joined_date="2025-01-20",
    ),
    Employee(
        id=4,
        full_name="Ananya Verma",
        email="ananya.verma@company.io",
        role="Senior Product Manager",
        department="Product",
        status="On Leave",
        location="Delhi NCR",
        joined_date="2024-11-12",
    ),
    Employee(
        id=5,
        full_name="Kabir Malhotra",
        email="kabir.m@company.io",
        role="DevOps & Cloud Engineer",
        department="Engineering",
        status="Active",
        location="Chandigarh",
        joined_date="2025-04-03",
    ),
    Employee(
        id=6,
        full_name="Meera Krishnan",
        email="meera.k@company.io",
        role="People Operations Lead",
        department="Operations",
        status="Onboarding",
        location="Remote",
        joined_date="2026-11-18",
    ),
]


@app.get("/api/employees", response_model=list[Employee])
def list_employees(search: str | None = None, department: str | None = None):
    results = employees_db
    if department and department != "All":
        results = [e for e in results if e.department.lower() == department.lower()]
    if search:
        q = search.lower().strip()
        results = [
            e
            for e in results
            if q in e.full_name.lower() or q in e.email.lower() or q in e.role.lower()
        ]
    return results


@app.post("/api/employees", response_model=Employee, status_code=201)
def create_employee(payload: EmployeeCreate):
    next_id = max((e.id for e in employees_db), default=0) + 1
    new_employee = Employee(id=next_id, **payload.model_dump())
    employees_db.insert(0, new_employee)
    return new_employee


@app.put("/api/employees/{employee_id}", response_model=Employee)
def update_employee(employee_id: int, payload: EmployeeCreate):
    for index, emp in enumerate(employees_db):
        if emp.id == employee_id:
            updated = Employee(id=employee_id, **payload.model_dump())
            employees_db[index] = updated
            return updated
    raise HTTPException(status_code=404, detail="Employee not found")


@app.delete("/api/employees/{employee_id}", status_code=204)
def delete_employee(employee_id: int):
    for index, emp in enumerate(employees_db):
        if emp.id == employee_id:
            employees_db.pop(index)
            return
    raise HTTPException(status_code=404, detail="Employee not found")


@app.get("/health")
def health_check():
    return {"status": "ok"}
