import java.util.Scanner;

// Custom exception class for invalid inputs
class InvalidInputException extends Exception {
    public InvalidInputException(String message) {
        super(message);
    }
}

public class ServicingSimulation {

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int simulationLength;
        int maxTellers;
        int totalCustomersServed = 0;
        int sumOfQueueLength = 0;
        int maxOfQueueLength = 0;

        System.out.println("-------------SETUP SIMULATION ENVIRONMENT-----------------");

        // Input Validation for Simulation Length
        while (true) {
            try {
                simulationLength = readPositiveInt(scanner, "Input simulation length (min): ");
                break;
            } catch (InvalidInputException e) {
                System.out.println(e.getMessage());
            }
        }

        // Input Validation for Number of Tellers

        while (true) {
            try {
                maxTellers = readPositiveInt(scanner, "Input number of counter: ");
                break;
            } catch (InvalidInputException e) {
                System.out.println(e.getMessage());
            }
        }

        System.out.println("\n--------------------- START SIMULATION ---------------------");

        // Teller Management Array
        
        int[] tellerLeaveTimes = new int[maxTellers];
        // Waiting Queue Initialization

        ListQueue waitLine = new ListQueue();

        // Main Simulation Loop

        for (int t = 1; t <= simulationLength; t++) {
            // Step 1: Free tellers whose customers finish at this minute
            for (int i = 0; i < maxTellers; i++) {
                if (tellerLeaveTimes[i] == t) {
                    tellerLeaveTimes[i] = 0;
                }
            }

            // Assign Waiting Customers
            
            while (!waitLine.empty()) {
                int freeTellerIndex = -1;
                for (int i = 0; i < maxTellers; i++) {
                    if (tellerLeaveTimes[i] == 0) {
                        freeTellerIndex = i;
                        break;
                    }
                }
                if (freeTellerIndex == -1) {
                    break; // No free tellers available
                }
                int servingTime = (Integer) waitLine.dequeue();
                tellerLeaveTimes[freeTellerIndex] = t + servingTime;
                totalCustomersServed++;
            }

            System.out.println("\nAt the beginning of iteration " + t + "...");
            int servingTime;
            // New Customer Input

            while (true) {
                try {
                    servingTime = readNonNegativeInt(scanner, "Input serving time for a new customer: ");
                    break;
                } catch (InvalidInputException e) {
                    System.out.println(e.getMessage());
                }
            }
            if (servingTime > 0) {
                boolean assigned = false;
                for (int i = 0; i < maxTellers; i++) {
                    if (tellerLeaveTimes[i] == 0) {
                        tellerLeaveTimes[i] = t + servingTime;
                        totalCustomersServed++;
                        assigned = true;
                        break;
                    }
                }
                // Queue Management
                if (!assigned) {
                    waitLine.enqueue(servingTime);
                }
            }

            // Display current status
            System.out.print("After " + t + " minute ## ");
            System.out.println();
            for (int i = 0; i < maxTellers; i++) {
                System.out.print("\tTeller_" + (i + 1) + "[" + tellerLeaveTimes[i] + "] ");
            }
            System.out.print("\tWaiting Queue: " + waitLine.toString());
            System.out.println();

            // Queue Statistics Update
            int currentQueueLength = waitLine.count();
            sumOfQueueLength += currentQueueLength;
            if (currentQueueLength > maxOfQueueLength) {
                maxOfQueueLength = currentQueueLength;
            }
        }

        // Final Statistics Calculation
        double averageQueueLength = (double) sumOfQueueLength / simulationLength;
        System.out.println("\n-------------END OF SIMULATION-------------");
        System.out.println("Total minute simulated: " + simulationLength + " minutes");
        System.out.println("Number of Tellers: " + maxTellers);
        System.out.println("Number of customer served: " + totalCustomersServed + " customers");
        System.out.printf("Average queue length: %.2f\n", averageQueueLength);
        System.out.println("Maximum queue length: " + maxOfQueueLength);

        scanner.close();
    }

    // Helper Method for Positive Integer Input
    private static int readPositiveInt(Scanner scanner, String prompt) throws InvalidInputException {
        System.out.print(prompt);
        if (scanner.hasNextInt()) {
            int value = scanner.nextInt();
            if (value > 0) {
                return value;
            } else {
                throw new InvalidInputException("Please enter a positive integer > 0\n");
            }
        } else {
            String input = scanner.next();
            throw new InvalidInputException("Invalid input: '" + input + "'. Please enter an integer.\n");
        }
    }

    // Helper Method for Non-Negative Integer Input
    private static int readNonNegativeInt(Scanner scanner, String prompt) throws InvalidInputException {
        System.out.print(prompt);
        if (scanner.hasNextInt()) {
            int value = scanner.nextInt();
            if (value >= 0) {
                return value;
            } else {
                throw new InvalidInputException("Please enter a non-negative integer.\n");
            }
        } else {
            String input = scanner.next();
            throw new InvalidInputException("Invalid input: '" + input + "'. Please enter an integer.\n");
        }
    }
    
}