class Employee {
    private String name;
    private int salary;


    public Employee() {
    }

    public String getName() {
        return name;
    }
    public void setName(String name){
        this.name = name;
    }
    public int getSalary() {
        return salary;
    }
    public void setSalary(int salary){
        this.salary = salary;
    } 
    // Method to display details
    public void displayDetails() {
        System.out.println("Employee: name = " + name + " salary = " + salary);
    }
}

