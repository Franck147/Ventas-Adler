export class CrearPermissionRequestDto {
  user_id: string;
  office_id?: string;
  permission_type_id?: string;
  request_date: string;
  start_time: string;
  end_time: string;
  description?: string;
}
