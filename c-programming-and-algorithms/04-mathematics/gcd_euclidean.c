#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int a, b, R;

    printf("Entrez un entier : ");
    scanf("%d", &a);
    printf("Entrez un entier : ");
    scanf("%d", &b);
    
    if (a == 0 && b != 0){
    	printf("Le PGCD est %d.", abs(b));
	}
	else if (a != 0 && b == 0){
    	printf("Le PGCD est %d.", abs(a));
	}
	else if (a == 0 && b == 0){
		printf("Le PGCD de 0 et 0 est indéfini.");
	}
	else {
    	R = a%b;
	
		while(R != 0){
			a = b;
			b = R;
			R = a%b;
		}
		printf("Le PGCD est %d.", abs(b));
	}
    
    return 0;
}
