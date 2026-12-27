import type { components, operations } from './schema';

// Friendly names for the generated OpenAPI types (`npm run api:types`). Never hand-copy API
// shapes — add an alias here instead (TECH_STACK §13.7).
type Schemas = components['schemas'];

export type ApiErrorBody = Schemas['ApiErrorDto'];
export type ErrorCode = ApiErrorBody['code'];

export type SessionResponse = Schemas['SessionResponseDto'];
export type User = SessionResponse['user'];
export type UserRole = User['role'];
export type MeResponse = Schemas['MeResponseDto'];
export type StudentProfile = NonNullable<MeResponse['studentProfile']>;
export type CurrentStay = NonNullable<MeResponse['currentStay']>;
export type UpdateStudentProfileInput = Schemas['UpdateStudentProfileDto'];

export type LoginInput = Schemas['LoginDto'];
export type RegisterStudentInput = Schemas['RegisterStudentDto'];
export type ForgotPasswordInput = Schemas['ForgotPasswordDto'];
export type ResetPasswordInput = Schemas['ResetPasswordDto'];
export type ChangePasswordInput = Schemas['ChangePasswordDto'];
export type DeleteAccountInput = Schemas['DeleteAccountDto'];
export type Gender = RegisterStudentInput['gender'];
export type Occupation = RegisterStudentInput['occupation'];

export type PublicHostel = Schemas['PublicHostelDto'];
export type PublicRoomType = PublicHostel['byRoomType'][number];
export type PublicRoom = PublicHostel['rooms'][number];
export type PublicSeat = PublicRoom['seats'][number];
export type SeatStatus = PublicSeat['status'];
export type GenderType = PublicHostel['genderType'];
export type Freshness = PublicHostel['freshness'];
export type Facility = PublicHostel['facilities'][number];

export type OwnerContact = Schemas['OwnerContactDto'];
export type ContactSource = NonNullable<
  NonNullable<operations['StudentHostelsController_contact']['parameters']['query']>['source']
>;

export type PublicEventInput = Schemas['PublicEventDto'];

export type CreateSeatRequestInput = Schemas['CreateSeatRequestDto'];
export type SeatRequest = Schemas['StudentSeatRequestDto'];
export type SeatRequestPage = Schemas['StudentSeatRequestPageDto'];
export type SeatRequestStatus = SeatRequest['status'];

export type FinderPage = Schemas['FinderPageDto'];
export type FinderCard = FinderPage['data'][number];
export type FinderQuery = NonNullable<
  operations['PublicHostelsController_search']['parameters']['query']
>;
export type MapPinsPage = Schemas['FinderMapResponseDto'];
export type MapPin = MapPinsPage['data'][number];
export type MapQuery = operations['PublicHostelsController_map']['parameters']['query'];
export type FinderSort = NonNullable<FinderQuery['sort']>;
export type FinderAvailability = NonNullable<FinderQuery['availability']>;

export type PublicPlans = Schemas['PublicPlansDto'];
/** A city with listed hostels. */
export type HostelCity = Schemas['FinderCityListDto']['data'][number];
export type UniversityOption = Schemas['PublicUniversityListDto']['data'][number];
export type City = Schemas['PublicCityListDto']['data'][number];
export type Area = Schemas['PublicAreaListDto']['data'][number];
export type Landmark = Schemas['PublicLandmarkListDto']['data'][number];
export type FacilityOption = Schemas['PublicFacilityListDto']['data'][number];
