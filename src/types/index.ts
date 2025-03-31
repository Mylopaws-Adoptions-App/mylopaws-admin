export enum PetType {
    Cat = 'Cat',
    Dog = 'Dog'
}

export enum Sex {
    Male = 'Male',
    Female = 'Female'
}

export interface CreateUserPayload {
    id: string;
    email: string;
    name?: string;
    imageUrl?: string;
}

export interface UpdateUserProfilePayload {
    name: string;
    imageUrl?: string;
}

export interface CreatePetPayload {
    name: string;
    imageUrl?: string;
    petType: PetType;
    petBreed?: string;
    age?: string;
    colour?: string;
    sex?: Sex;
    weight?: number;
    vaccination?: boolean;
    neutered?: boolean;
    disability?: boolean;
    medicalConditions?: string[];
    bio?: string;
}

export interface Pet {
    id: string;
    name: string;
    imageUrl?: string;
    petType: PetType;
    petBreed?: string;
    age?: string;
    colour?: string;
    sex?: Sex;
    weight?: number;
    vaccination: boolean;
    neutered: boolean;
    disability: boolean;
    medicalConditions: string[];
    bio?: string;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
}

export interface User {
    id: string;
    email: string;
    name?: string;
    imageUrl?: string;
    createdAt: Date;
    updatedAt: Date;
    pets?: Pet[];
}