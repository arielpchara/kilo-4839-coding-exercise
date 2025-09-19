"use client";
import "./college-review-finder.css";
import { AutocompleteInput } from "../AutocompleteInput";

import { useCallback, useState } from "react";
import {
  fetchAutocomplete,
  fetchCollegeByUuid,
} from "@/client/api/college-review.api";
import {
  OnSelect,
  SuggestionsItem,
} from "../AutocompleteInput/AutocompleteInput";
import { Autocomplete } from "@/app/interfaces/Autocomplete";
import { Review } from "@/app/interfaces/Review";

interface CollegeReviewFinderState {
  query: string;
  isLoading: boolean;
  autocompleteList?: Autocomplete[];
  reviewList?: Review[];
  selectedCollege?: Autocomplete;
}

function toSuggestions(
  collegeReviews: Autocomplete[] = [],
): SuggestionsItem<Autocomplete>[] {
  return collegeReviews.map((cr) => ({
    title: cr.name,
    value: cr,
  }));
}

function randomRating() {
  const rating = Math.floor(Math.random() * 5) + 1;
  const start = new Array(5).fill(0).map((_, i) => i < rating);
  return start;
}

export function CollegeReviewFinder() {
  const [state, setState] = useState<CollegeReviewFinderState>({
    query: "",
    isLoading: false,
    reviewList: [],
    autocompleteList: [],
  });

  const handleChange = useCallback(
    async (query: string) => {
      console.log("Searching for:", query);
      if (!query) {
        setState((prev) => ({
          ...prev,
          query,
          collegeReviews: [],
          autocompleteList: [],
          selectedCollege: undefined,
        }));
        return;
      }
      if (query === state.selectedCollege?.name) {
        return;
      }
      setState((prev) => ({ ...prev, isLoading: true, query }));
      const result = await fetchAutocomplete(query);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        autocompleteList: result,
      }));
    },
    [state.selectedCollege],
  );

  const handleSelect: OnSelect<Autocomplete> = useCallback(
    async (review: Autocomplete) => {
      console.log("Selected college review:", review);
      setState((prev) => ({
        ...prev,
        isLoading: true,
        selectedCollege: review,
        query: review.name,
        collegeReviews: [],
        autocompleteList: [],
      }));
      const result = await fetchCollegeByUuid(review.uuid);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        reviewList: result || [],
      }));
    },
    [],
  );

  return (
    <div className="college-review-finder">
      <h2>Find College Reviews</h2>
      <AutocompleteInput
        isLoading={state.isLoading}
        limit={5}
        suggestions={toSuggestions(state.autocompleteList)}
        onChange={handleChange}
        onSelect={handleSelect}
        placeholder="Search for a college review..."
      />
      {state.selectedCollege && (
        <div className="college-review-finder_college">
          <h3>Reviews for {state.selectedCollege.name}</h3>
          {state.reviewList && state.reviewList.length > 0 ? (
            <ul className="college-review-finder_reviews">
              {state.reviewList.map((review, index) => (
                <li key={index} className="college-review-finder_details">
                  <div className="college-review-finder_avatar">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 448 512"
                    >
                      <path
                        fill="#000000"
                        d="M313.6 304c-28.7 0-42.5 16-89.6 16c-47.1 0-60.8-16-89.6-16C60.2 304 0 364.2 0 438.4V464c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48v-25.6c0-74.2-60.2-134.4-134.4-134.4zM400 464H48v-25.6c0-47.6 38.8-86.4 86.4-86.4c14.6 0 38.3 16 89.6 16c51.7 0 74.9-16 89.6-16c47.6 0 86.4 38.8 86.4 86.4V464zM224 288c79.5 0 144-64.5 144-144S303.5 0 224 0S80 64.5 80 144s64.5 144 144 144zm0-240c52.9 0 96 43.1 96 96s-43.1 96-96 96s-96-43.1-96-96s43.1-96 96-96z"
                      ></path>
                    </svg>
                  </div>
                  <div>
                    <h4>Anonymous</h4>
                    <p>{review.reviewText}</p>
                    <div>
                      {randomRating().map((r, i) => (
                        <svg
                          key={i}
                          xmlns="http://www.w3.org/2000/svg"
                          width="8"
                          height="8"
                          viewBox="0 0 24 24"
                        >
                          <path
                            fill={r ? "#F00" : "#CCC"}
                            d="M22 10.1c.1-.5-.3-1.1-.8-1.1l-5.7-.8L12.9 3c-.1-.2-.2-.3-.4-.4c-.5-.3-1.1-.1-1.4.4L8.6 8.2L2.9 9c-.3 0-.5.1-.6.3c-.4.4-.4 1 0 1.4l4.1 4l-1 5.7c0 .2 0 .4.1.6c.3.5.9.7 1.4.4l5.1-2.7l5.1 2.7c.1.1.3.1.5.1h.2c.5-.1.9-.6.8-1.2l-1-5.7l4.1-4c.2-.1.3-.3.3-.5z"
                          ></path>
                        </svg>
                      ))}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p>No reviews found for this college.</p>
          )}
        </div>
      )}
    </div>
  );
}
