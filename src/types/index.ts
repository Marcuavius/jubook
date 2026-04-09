export interface Book {
  id: string;
  title: string;
  author: string;
  mood: string;
  coverColor: string;
  coverImage?: string;
  description?: string;
  categories?: string[];
  rating?: number;
}

export type RootStackParamList = {
  Main: undefined;
  BookDetail: { book: Book };
};

export type TabParamList = {
  Explore: undefined;
  Feed: undefined;
  Profile: undefined;
};
