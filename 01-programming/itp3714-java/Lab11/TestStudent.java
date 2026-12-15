public class TestStudent {
	public static void main(String[] args) {
		Student emp1 = new Student();
		Student emp2 = new Student();
        Student emp3 = new Student();
		int oldscore;

		// Part 1-2 here
		emp1.setName("Cheung Siu Ming");
		emp1.setId(310567);
        emp1.setScore(87.1);

		emp2.setName("Ng Wai Man");
		emp2.setId(451267);
        emp2.setScore(77.5);

        emp3.setName("Wong Sui Kai");
		emp3.setId(789014);
        emp3.setScore(83.4);

		System.out.println("Student 1: name=" + emp1.getName() +" id=" + emp1.getId() +
		 " Score=" + emp1.getScore()
		);
		System.out.println("Student 1: name=" + emp2.getName() +" id=" + emp2.getId() +
		 " Score=" + emp2.getScore()
		); 
		System.out.println("Student 1: name=" + emp3.getName() +" id=" + emp3.getId() +
		 " Score=" + emp3.getScore()
		); 
		System.out.println("");
		System.out.println("Average Score = " + ((emp1.getScore() + emp2.getScore() + emp3.getScore()) / 3)
		);
	}
}
