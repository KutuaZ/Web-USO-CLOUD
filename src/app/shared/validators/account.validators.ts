import { AbstractControl, ValidationErrors } from '@angular/forms';

export const PHONE_PATTERN = /^(\+56)?9\d{8}$/;
export const PASSWORD_PATTERN = /^(?=.*[A-Z])(?=.*\d).+$/;

export function validarEdad(control: AbstractControl): ValidationErrors | null {
  if (!control.value) {
    return null;
  }

  const fecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(control.value);
  if (!fecha) {
    return { edadMinima: true };
  }

  const anioNacimiento = Number(fecha[1]);
  const mesNacimiento = Number(fecha[2]);
  const diaNacimiento = Number(fecha[3]);
  const diasDelMes = new Date(Date.UTC(anioNacimiento, mesNacimiento, 0)).getUTCDate();

  if (
    anioNacimiento < 1 ||
    mesNacimiento < 1 ||
    mesNacimiento > 12 ||
    diaNacimiento < 1 ||
    diaNacimiento > diasDelMes
  ) {
    return { edadMinima: true };
  }

  const hoy = new Date();
  let edad = hoy.getFullYear() - anioNacimiento;
  const cumpleanosPendiente =
    hoy.getMonth() + 1 < mesNacimiento ||
    (hoy.getMonth() + 1 === mesNacimiento && hoy.getDate() < diaNacimiento);

  if (cumpleanosPendiente) {
    edad--;
  }

  return edad >= 13 ? null : { edadMinima: true };
}
