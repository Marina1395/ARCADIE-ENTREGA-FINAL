-- ARCADIE COLLEGE - Esquema sin datos personales ni registros de pruebas
-- Generado a partir de la copia del 30/10/2026. Restaurar en una base vacia.
-- No probado mediante restauracion real.

--
-- PostgreSQL database dump
--


-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

-- Started on 2026-10-30 13:55:54

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 228 (class 1259 OID 24801)
-- Name: campana; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.campana (
    id_campana integer NOT NULL,
    nombre character varying(150) NOT NULL,
    estado character varying(30) DEFAULT 'pendiente'::character varying NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- TOC entry 229 (class 1259 OID 24811)
-- Name: campana_entidad; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.campana_entidad (
    id_campana integer NOT NULL,
    id_entidad integer NOT NULL
);


--
-- TOC entry 231 (class 1259 OID 24829)
-- Name: campana_envio; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.campana_envio (
    id_campana_envio integer NOT NULL,
    id_campana integer NOT NULL,
    id_entidad integer NOT NULL,
    id_email integer NOT NULL,
    email_destino character varying(255) NOT NULL,
    fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    fecha_envio timestamp without time zone,
    estado character varying(30) DEFAULT 'pendiente'::character varying NOT NULL,
    message_id character varying(255),
    error text,
    CONSTRAINT chk_campana_envio_estado CHECK (((estado)::text = ANY ((ARRAY['pendiente'::character varying, 'enviando'::character varying, 'enviado'::character varying, 'error'::character varying])::text[])))
);


--
-- TOC entry 230 (class 1259 OID 24828)
-- Name: campana_envio_id_campana_envio_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.campana_envio ALTER COLUMN id_campana_envio ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.campana_envio_id_campana_envio_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 227 (class 1259 OID 24800)
-- Name: campana_id_campana_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.campana ALTER COLUMN id_campana ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.campana_id_campana_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 220 (class 1259 OID 16519)
-- Name: entidad; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.entidad (
    id_entidad integer CONSTRAINT colegio_id_colegio_not_null NOT NULL,
    nombre character varying(150) CONSTRAINT colegio_nombre_not_null NOT NULL,
    direccion character varying(255) CONSTRAINT colegio_direccion_not_null NOT NULL,
    email1 character varying(255) CONSTRAINT colegio_email1_not_null NOT NULL,
    email2 character varying(255),
    telefono character varying(20),
    otra_informacion text,
    estado boolean CONSTRAINT colegio_estado_not_null NOT NULL,
    tipo_entidad character varying(20) DEFAULT 'colegio'::character varying CONSTRAINT colegio_tipo_entidad_not_null NOT NULL,
    email3 character varying(255),
    email4 character varying(255),
    email5 character varying(255),
    CONSTRAINT tipo_entidad_valido CHECK (((tipo_entidad)::text = ANY ((ARRAY['empresa'::character varying, 'colegio'::character varying])::text[])))
);


--
-- TOC entry 219 (class 1259 OID 16518)
-- Name: colegio_id_colegio_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.entidad ALTER COLUMN id_entidad ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.colegio_id_colegio_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 222 (class 1259 OID 16541)
-- Name: email; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.email (
    id_email integer NOT NULL,
    nombre character varying NOT NULL,
    asunto_plantilla character varying NOT NULL,
    cuerpo_html_plantilla text NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    usuario_creacion character varying
);


--
-- TOC entry 223 (class 1259 OID 16556)
-- Name: email_envio; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.email_envio (
    id_envio integer NOT NULL,
    id_email integer NOT NULL,
    id_entidad integer CONSTRAINT email_envio_id_colegio_not_null NOT NULL,
    email_destino character varying NOT NULL,
    asunto_final character varying NOT NULL,
    cuerpo_html_final text NOT NULL,
    fecha_envio timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    estado character varying NOT NULL,
    message_id character varying,
    fecha_lectura timestamp without time zone,
    error text
);


--
-- TOC entry 224 (class 1259 OID 16581)
-- Name: email_envio_id_envio_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.email_envio ALTER COLUMN id_envio ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.email_envio_id_envio_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 221 (class 1259 OID 16540)
-- Name: email_id_email_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.email ALTER COLUMN id_email ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.email_id_email_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 226 (class 1259 OID 16609)
-- Name: registro_envios_empresas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.registro_envios_empresas (
    id_registro integer NOT NULL,
    nombre_empresa character varying(150) NOT NULL,
    email_destino character varying(255) NOT NULL,
    id_email integer,
    fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    estado character varying(40) NOT NULL,
    message_id character varying(255),
    error text
);


--
-- TOC entry 225 (class 1259 OID 16608)
-- Name: registro_envios_empresas_id_registro_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.registro_envios_empresas ALTER COLUMN id_registro ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.registro_envios_empresas_id_registro_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 5080 (class 0 OID 24801)
-- Dependencies: 228
-- Data for Name: campana; Type: TABLE DATA; Schema: public; Owner: postgres
--

--
-- TOC entry 5081 (class 0 OID 24811)
-- Dependencies: 229
-- Data for Name: campana_entidad; Type: TABLE DATA; Schema: public; Owner: postgres
--

--
-- TOC entry 5083 (class 0 OID 24829)
-- Dependencies: 231
-- Data for Name: campana_envio; Type: TABLE DATA; Schema: public; Owner: postgres
--

--
-- TOC entry 5074 (class 0 OID 16541)
-- Dependencies: 222
-- Data for Name: email; Type: TABLE DATA; Schema: public; Owner: postgres
--

--
-- TOC entry 5075 (class 0 OID 16556)
-- Dependencies: 223
-- Data for Name: email_envio; Type: TABLE DATA; Schema: public; Owner: postgres
--

--
-- TOC entry 5072 (class 0 OID 16519)
-- Dependencies: 220
-- Data for Name: entidad; Type: TABLE DATA; Schema: public; Owner: postgres
--

--
-- TOC entry 5078 (class 0 OID 16609)
-- Dependencies: 226
-- Data for Name: registro_envios_empresas; Type: TABLE DATA; Schema: public; Owner: postgres
--

--
-- TOC entry 5089 (class 0 OID 0)
-- Dependencies: 230
-- Name: campana_envio_id_campana_envio_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

--
-- TOC entry 5090 (class 0 OID 0)
-- Dependencies: 227
-- Name: campana_id_campana_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

--
-- TOC entry 5091 (class 0 OID 0)
-- Dependencies: 219
-- Name: colegio_id_colegio_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

--
-- TOC entry 5092 (class 0 OID 0)
-- Dependencies: 224
-- Name: email_envio_id_envio_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

--
-- TOC entry 5093 (class 0 OID 0)
-- Dependencies: 221
-- Name: email_id_email_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

--
-- TOC entry 5094 (class 0 OID 0)
-- Dependencies: 225
-- Name: registro_envios_empresas_id_registro_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

--
-- TOC entry 4912 (class 2606 OID 24817)
-- Name: campana_entidad campana_entidad_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campana_entidad
    ADD CONSTRAINT campana_entidad_pkey PRIMARY KEY (id_campana, id_entidad);


--
-- TOC entry 4914 (class 2606 OID 24844)
-- Name: campana_envio campana_envio_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campana_envio
    ADD CONSTRAINT campana_envio_pkey PRIMARY KEY (id_campana_envio);


--
-- TOC entry 4910 (class 2606 OID 24810)
-- Name: campana campana_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campana
    ADD CONSTRAINT campana_pkey PRIMARY KEY (id_campana);


--
-- TOC entry 4897 (class 2606 OID 16524)
-- Name: entidad colegio_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entidad
    ADD CONSTRAINT colegio_pkey PRIMARY KEY (id_entidad);


--
-- TOC entry 4903 (class 2606 OID 16570)
-- Name: email_envio email_envio_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_envio
    ADD CONSTRAINT email_envio_pkey PRIMARY KEY (id_envio);


--
-- TOC entry 4901 (class 2606 OID 16553)
-- Name: email email_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email
    ADD CONSTRAINT email_pkey PRIMARY KEY (id_email);


--
-- TOC entry 4906 (class 2606 OID 16623)
-- Name: registro_envios_empresas registro_envios_empresas_email_unico; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registro_envios_empresas
    ADD CONSTRAINT registro_envios_empresas_email_unico UNIQUE (email_destino);


--
-- TOC entry 4908 (class 2606 OID 16621)
-- Name: registro_envios_empresas registro_envios_empresas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registro_envios_empresas
    ADD CONSTRAINT registro_envios_empresas_pkey PRIMARY KEY (id_registro);


--
-- TOC entry 4899 (class 2606 OID 16603)
-- Name: entidad unique_entidad; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entidad
    ADD CONSTRAINT unique_entidad UNIQUE (nombre, direccion, email1);


--
-- TOC entry 4904 (class 1259 OID 16629)
-- Name: registro_envios_empresas_email_normalizado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX registro_envios_empresas_email_normalizado ON public.registro_envios_empresas USING btree (lower(TRIM(BOTH FROM email_destino)));


--
-- TOC entry 4915 (class 1259 OID 24860)
-- Name: uq_campana_envio_destinatario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_campana_envio_destinatario ON public.campana_envio USING btree (id_campana, lower(TRIM(BOTH FROM email_destino))) WHERE ((estado)::text = ANY ((ARRAY['pendiente'::character varying, 'enviando'::character varying, 'enviado'::character varying])::text[]));


--
-- TOC entry 4919 (class 2606 OID 24818)
-- Name: campana_entidad campana_entidad_id_campana_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campana_entidad
    ADD CONSTRAINT campana_entidad_id_campana_fkey FOREIGN KEY (id_campana) REFERENCES public.campana(id_campana);


--
-- TOC entry 4920 (class 2606 OID 24823)
-- Name: campana_entidad campana_entidad_id_entidad_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campana_entidad
    ADD CONSTRAINT campana_entidad_id_entidad_fkey FOREIGN KEY (id_entidad) REFERENCES public.entidad(id_entidad);


--
-- TOC entry 4921 (class 2606 OID 24845)
-- Name: campana_envio fk_campana_envio_campana; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campana_envio
    ADD CONSTRAINT fk_campana_envio_campana FOREIGN KEY (id_campana) REFERENCES public.campana(id_campana);


--
-- TOC entry 4922 (class 2606 OID 24855)
-- Name: campana_envio fk_campana_envio_email; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campana_envio
    ADD CONSTRAINT fk_campana_envio_email FOREIGN KEY (id_email) REFERENCES public.email(id_email);


--
-- TOC entry 4923 (class 2606 OID 24850)
-- Name: campana_envio fk_campana_envio_entidad; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campana_envio
    ADD CONSTRAINT fk_campana_envio_entidad FOREIGN KEY (id_entidad) REFERENCES public.entidad(id_entidad);


--
-- TOC entry 4916 (class 2606 OID 16576)
-- Name: email_envio fk_email_envio_colegio; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_envio
    ADD CONSTRAINT fk_email_envio_colegio FOREIGN KEY (id_entidad) REFERENCES public.entidad(id_entidad) NOT VALID;


--
-- TOC entry 4917 (class 2606 OID 16571)
-- Name: email_envio fk_email_envio_email; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_envio
    ADD CONSTRAINT fk_email_envio_email FOREIGN KEY (id_email) REFERENCES public.email(id_email) NOT VALID;


--
-- TOC entry 4918 (class 2606 OID 16624)
-- Name: registro_envios_empresas registro_envios_empresas_id_email_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registro_envios_empresas
    ADD CONSTRAINT registro_envios_empresas_id_email_fkey FOREIGN KEY (id_email) REFERENCES public.email(id_email);


-- Completed on 2026-10-30 13:55:55

--
-- PostgreSQL database dump complete
--


