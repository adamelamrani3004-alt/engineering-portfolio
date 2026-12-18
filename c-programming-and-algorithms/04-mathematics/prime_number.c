#include<stdio.h>
int main(void){
	int N, i, P, R;
	do{
		printf("Entrez un entier : ");
		scanf("%d", &N);
	}while(N<=0);
	P=1;
	switch(N){
		case 1 : printf("Le nombre %d n'est pas premier.", N); break;
		case 2 : printf("Le nombre %d est premier.", N); break;
		default :
			for(i=2; i*i<=N; i++){
				R = N%i;
				if (R==0){
					P = 0;
					break;
				}
			}
			if (P == 0){
				printf("Le nombre %d n'est pas premier.", N);
			}
			else{
				printf("Le nombre %d est premier.", N);
			}
	}
	return 0;
}
