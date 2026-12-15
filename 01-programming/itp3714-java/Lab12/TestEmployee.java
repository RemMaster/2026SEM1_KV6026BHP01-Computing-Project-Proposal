public class TestEmployee {
    public static void main(String[] args) {
        Employee emp1 = new Employee();
        Employee emp2 = new Employee();

		emp1.setName("Chan Tai Man");
		emp1.setSalary(12000);

		emp2.setName("Tam Ping Shing");
		emp2.setSalary(13500);
        // Use displayDetails() to print employee information
        System.out.println("Before salary increase:");
        emp1.displayDetails();
        emp2.displayDetails();
    }
}
